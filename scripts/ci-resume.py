"""Explique les échecs de la CI : une annonce par job et par test en échec, et un résumé en tête de l'exécution.

Usage : ci-resume.py, dans un job lancé après les autres. Lit GitHub avec « gh api ».
Ne juge rien : le verdict reste celui de ci-ok. Sort toujours en 0, même si GitHub ne répond pas.
"""

import html
import json
import os
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

ANNONCES_MAX = 10  # GitHub n'affiche pas plus d'erreurs par étape
LIGNES_MAX = 40
CARACTERES_MAX = 300  # par ligne
DELAI_APPEL = 20  # secondes

DATE = re.compile(r"^\ufeff?\d{4}-\d\d-\d\dT[\d:.]+Z ?", re.M)
ECHAPPEMENT = re.compile(r"\x1b\[[0-9;?]*[a-zA-Z]")

PLAYWRIGHT = re.compile(r"^  (?:\d+\)|✘ +\d+) \[([^\]]+)\] › (tests/\S+?):(\d+):\d+ › (.+)$", re.M)
PLAYWRIGHT_TOTAL = re.compile(r"^Running (\d+) tests? using", re.M)
PLAYWRIGHT_RANG = re.compile(r"^  [✓✘-] +(\d+) \[", re.M)
PYTEST = re.compile(r"^(?:FAILED|ERROR) (apps/\S+?\.py)(?:::(\S+))?", re.M)
VITEST = re.compile(r"^ FAIL  (\S+)(?: > (.+))?$", re.M)
# Début du détail des échecs ; sans lui, l'extrait est la fin du journal
DETAIL = re.compile(r"^  1\) \[|^=+ (?:FAILURES|ERRORS) =+$|^⎯+ Failed (?:Tests|Suites)", re.M)


def lire(chemin):
    commande = ["gh", "api", "--allow-escape-sequences", chemin]
    return subprocess.run(
        commande, check=True, capture_output=True, encoding="utf-8", errors="replace", timeout=DELAI_APPEL
    ).stdout


def lire_journal(depot, job):
    """Journal du job jusqu'à sa première erreur : la suite vient des étapes de nettoyage."""
    try:
        texte = lire(f"repos/{depot}/actions/jobs/{job['id']}/logs")
    except (OSError, subprocess.SubprocessError):
        return None
    texte = ECHAPPEMENT.sub("", DATE.sub("", texte.replace("\r", "")))
    return texte.split("##[error]", 1)[0]


def lire_messages(depot, job):
    try:
        annotations = json.loads(lire(f"repos/{depot}/check-runs/{job['id']}/annotations"))
        return " ".join(a["message"] for a in annotations)
    except (OSError, ValueError, subprocess.SubprocessError):
        return ""


def ligne_de(journal, chemin):
    trouvee = re.search(rf"(?:^|\s){re.escape(chemin)}:(\d+)", journal)
    return int(trouvee[1]) if trouvee else 1


def tests_en_echec(journal):
    """Liste de (fichier, ligne, titre), sans doublon ; un test navigateur cite ses largeurs."""
    navigateur = {}
    for largeur, fichier, ligne, titre in PLAYWRIGHT.findall(journal):
        titre = re.sub(r"( ─+| \([\d.]+m?s\))?\s*$", "", titre)
        largeurs = navigateur.setdefault((f"apps/web/e2e/{fichier}", int(ligne), titre), [])
        if largeur not in largeurs:
            largeurs.append(largeur)
    tests = [(f, n, f"{titre} ({', '.join(larges)})") for (f, n, titre), larges in navigateur.items()]
    for fichier, titre in PYTEST.findall(journal):
        tests.append((f"apps/api/{fichier}", ligne_de(journal, fichier), titre or "fichier illisible"))
    for fichier, titre in VITEST.findall(journal):
        tests.append((f"apps/web/{fichier}", ligne_de(journal, fichier), titre or "fichier illisible"))
    return list(dict.fromkeys(tests)), sum(map(len, navigateur.values()))


def compter(nombre):
    return f"{nombre} test{'s' if nombre > 1 else ''} en échec"


def expliquer(job, messages, journal, nombre):
    arretee = next((e["name"] for e in job["steps"] if e["conclusion"] not in ("success", "skipped", None)), "")
    etape = arretee.removeprefix("Run ") or "inconnue"
    delai = re.search(r"maximum execution time of (\w+)", messages)
    if delai:
        total, rangs = PLAYWRIGHT_TOTAL.search(journal), PLAYWRIGHT_RANG.findall(journal)
        if total and rangs:
            bilan = compter(nombre) if nombre else "aucun test en échec"
            return f"délai dépassé ({delai[1]}), arrêté au test {max(map(int, rangs))} sur {total[1]}, {bilan}"
        return f"délai dépassé ({delai[1]}) pendant l'étape « {etape} »"
    if "higher priority waiting request" in messages:
        return "annulé : un commit plus récent a relancé la CI"
    if nombre:
        return compter(nombre)
    if job["conclusion"] == "cancelled":
        return f"annulé pendant l'étape « {etape} »"
    avant = ", avant les tests" if job["name"].startswith("e2e") and not etape.startswith("make e2e ") else ""
    return f"étape « {etape} » en échec{avant}"


def extraire(journal):
    detail = DETAIL.search(journal)
    lignes = journal[detail.start() :].splitlines()[:LIGNES_MAX] if detail else journal.splitlines()[-LIGNES_MAX:]
    return "\n".join(ligne[:CARACTERES_MAX] for ligne in lignes)


def analyser(depot, job):
    journal, messages = lire_journal(depot, job), lire_messages(depot, job)
    tests, navigateur = tests_en_echec(journal or "")
    # Un test navigateur compte une fois par largeur, comme dans le bilan de Playwright
    nombre = navigateur + sum(1 for t in tests if not t[0].startswith("apps/web/e2e/"))
    return job, expliquer(job, messages, journal or "", nombre), tests, journal


def annoncer(message, **proprietes):
    """Commande « ::error » de GitHub, échappée : un journal ne doit pas pouvoir en écrire une autre."""

    def proteger(texte):
        return str(texte).replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")

    champs = [f"{k}={proteger(v).replace(':', '%3A').replace(',', '%2C')}" for k, v in proprietes.items()]
    return f"::error {','.join(champs)}::{proteger(message)}"


def rediger(analyses):
    lignes = ["## Pourquoi la CI est en échec", ""]
    for job, cause, tests, journal in analyses:
        lignes += [f"### [{html.escape(job['name'])}]({job['html_url']})", "", html.escape(cause), ""]
        lignes += [f"- <code>{html.escape(f'{f}:{n}')}</code> {html.escape(titre)}" for f, n, titre in tests]
        if journal is None:
            lignes += ["", "Journal indisponible : ouvrir le job.", ""]
        else:
            extrait = html.escape(extraire(journal))
            # <pre> en début de ligne : sinon, Markdown en sortirait à la première ligne vide
            lignes += ["", f"<pre>{extrait}</pre>", ""]
    return "\n".join(lignes)


def main():
    depot, execution = os.environ["GITHUB_REPOSITORY"], os.environ["GITHUB_RUN_ID"]
    essai = os.environ["GITHUB_RUN_ATTEMPT"]
    try:
        jobs = json.loads(lire(f"repos/{depot}/actions/runs/{execution}/attempts/{essai}/jobs?per_page=100"))["jobs"]
    except (OSError, ValueError, KeyError, subprocess.SubprocessError) as erreur:
        print(f"::warning::Résumé des échecs indisponible : {type(erreur).__name__}")
        return
    echecs = [j for j in jobs if j["conclusion"] not in ("success", "skipped", None)]
    with ThreadPoolExecutor(8) as taches:
        analyses = list(taches.map(lambda job: analyser(depot, job), echecs))

    annonces = [annoncer(f"{cause} — {job['html_url']}", title=job["name"]) for job, cause, _, _ in analyses]
    for job, _, tests, _ in analyses:
        annonces += [annoncer(titre, file=f, line=n, title=job["name"]) for f, n, titre in tests]
    print("\n".join(annonces[:ANNONCES_MAX]))
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as resume:
        resume.write(rediger(analyses))


if __name__ == "__main__":
    sys.exit(main())
