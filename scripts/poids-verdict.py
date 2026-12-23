"""Juge le poids des pages mesurées. Les mesures arrivent sur l'entrée standard.

Usage : poids-verdict.py <plafonds.json> < mesures.json
Sorties : 0 tout passe, 1 dépassement ou page invalide, 2 entrée ou configuration invalide.
"""

import json
import re
import sys
from urllib.parse import urlsplit

KO = 1000
CATEGORIES = (("javascript", "JavaScript"), ("polices", "polices"), ("total", "total"))
# Latin étendu de Rajdhani : chargé seulement par les textes qui en ont besoin
HORS_PLAFOND = re.compile(r"Rajdhani-\d{3}-ext[^/]*\.woff2")


def est_image(ressource):
    return ressource["genre"] == "Image" or ressource["mime"].startswith("image/")


def categories(ressource):
    """Catégories dans lesquelles compte une ressource ; les images ne comptent dans aucune."""
    genre, mime = ressource["genre"], ressource["mime"]
    if est_image(ressource):
        return set()
    trouvees = {"total"}
    if genre == "Script" or "javascript" in mime:
        trouvees.add("javascript")
    if genre == "Font" or mime.startswith("font/"):
        trouvees.add("polices")
    return trouvees


def ko(octets):
    return f"{octets / KO:.1f}".replace(".", ",")


def juger(page, plafonds):
    """Affiche le verdict d'une page. Retourne « None » si elle passe, sinon la nature de l'échec."""
    titre = f"{page['chemin']} ({page['type']})"
    if page["statut"] != 200:
        print(f"ÉCHEC {titre} : la page répond {page['statut']}, 200 attendu")
        return "page"
    # Une autre page serait pesée sous ce nom
    if page["final"] != page["chemin"]:
        print(f"ÉCHEC {titre} : redirigée vers {page['final']}")
        return "page"
    if not any(r["genre"] == "Document" and r["octets"] > 0 for r in page["ressources"]):
        print(f"ÉCHEC {titre} : aucun document mesuré")
        return "page"
    # Une réponse d'erreur, très légère, ferait passer la page pour plus légère qu'elle n'est
    erreurs = [r for r in page["ressources"] if r["statut"] >= 400]
    if erreurs:
        for r in erreurs:
            print(f"ÉCHEC {titre} : {r['url']} répond {r['statut']}")
        return "page"

    comptees = [r for r in page["ressources"] if not HORS_PLAFOND.search(r["url"])]
    for r in page["ressources"]:
        if HORS_PLAFOND.search(r["url"]):
            print(f"hors plafond {titre} : {urlsplit(r['url']).path} {ko(r['octets'])} Ko")

    limites = [(nom, [r for r in comptees if cle in categories(r)], plafonds[cle]) for cle, nom in CATEGORIES]
    # Le budget d'images est déclaré par la page, pas par son type
    if "images" in page:
        limites.append(("images", [r for r in comptees if est_image(r)], page["images"]))

    detail, depassements = [], 0
    for nom, fichiers, plafond in limites:
        octets = sum(r["octets"] for r in fichiers)
        detail.append(f"{nom} {ko(octets)}/{plafond} Ko")
        if octets > plafond * KO:
            depassements += 1
            exces = ko(octets - plafond * KO)
            print(f"DÉPASSEMENT {titre} : {nom} {ko(octets)} Ko pour {plafond} Ko (+{exces} Ko)")
            for r in sorted(fichiers, key=lambda r: r["octets"], reverse=True)[:5]:
                print(f"    {urlsplit(r['url']).path} {ko(r['octets'])} Ko")
    if depassements:
        return "plafond"
    print(f"OK {titre} : {' · '.join(detail)}")
    return None


def main(chemin):
    try:
        with open(chemin, encoding="utf-8") as fichier:
            plafonds = json.load(fichier)
        pages = json.load(sys.stdin)["pages"]
        if not pages:
            raise ValueError("aucune page mesurée")
        inconnus = sorted({p["type"] for p in pages} - set(plafonds))
        if inconnus:
            raise ValueError(f"type de page inconnu : {', '.join(inconnus)}")
        for page in pages:
            # « true » est un entier pour Python
            budget = page.get("images", 0)
            if type(budget) is not int or budget < 0:
                raise ValueError(f"budget d'images invalide pour {page['chemin']} : {budget!r}")
        echecs = [juger(page, plafonds[page["type"]]) for page in pages]
    except (OSError, ValueError, KeyError, TypeError) as erreur:
        print(f"poids : entrée ou configuration invalide : {erreur!r}", file=sys.stderr)
        return 2
    if "plafond" in echecs:
        print("Un dépassement se corrige ; relever un plafond demande l'accord du porteur.")
    return 1 if any(echecs) else 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print(__doc__, file=sys.stderr)
        sys.exit(2)
    sys.exit(main(sys.argv[1]))
