"""Contrôle le site compilé, démarré avec FBSE_ENV=production.

- les démonstrations répondent 404 sans rien envoyer (porte de « src/proxy.ts ») ;
- une adresse sans page répond 404 avec un document rendu par le serveur : langue, titre, en-tête et pied ;
- un article inconnu répond 404 et l'article retiré des données de démonstration 410, avec le même document ;
- l'accueil répond 200, pour que ces contrôles ne réussissent pas sur un site cassé.

Avec « --api-arretee », à lancer une fois l'API arrêtée : la liste et une fiche répondent 503 avec ce même document,
et l'accueil toujours 200.

Usage : poids-production.py <adresse> [--api-arretee]
Sorties : 0 conforme, 1 écart, 2 usage.
"""

import sys
from html.parser import HTMLParser
from http.client import HTTPConnection, HTTPException
from urllib.parse import urlsplit

DEMONSTRATIONS = (
    ("/demo/composants", {}),
    ("/en/demo/composants", {}),
    ("/fr/demo/composants", {}),
    ("/demo/mesure", {}),
    ("/en/demo/mesure", {}),
    # Une demande de données React passait la seule barrière de la mise en page
    ("/demo/composants", {"RSC": "1"}),
)
# Adresses des données de démonstration de l'API (« apps/actualites/demo_articles.py »)
ARTICLE = "/actualites/la-selection-tekken-devoilee-pour-les-championnats-dafrique"
RETIRE = "/actualites/ancien-appel-aux-benevoles"


def bilingue(chemin, statut, francais, anglais):
    """Le même contrôle en français et en anglais : (chemin, statut, langue, h1)."""
    return ((chemin, statut, "fr", francais), (f"/en{chemin}", statut, "en", anglais))


ABSENTES = (
    *bilingue("/inconnu", 404, "Page introuvable", "Page not found"),
    *bilingue("/actualites/article-inconnu", 404, "Page introuvable", "Page not found"),
    *bilingue(RETIRE, 410, "Ce contenu n'existe plus", "This content no longer exists"),
)
INDISPONIBLES = tuple(
    controle
    for chemin in ("/actualites", ARTICLE)
    for controle in bilingue(chemin, 503, "Page momentanément indisponible", "Page temporarily unavailable")
)


class Document(HTMLParser):
    """Ce que le serveur a réellement rendu : le contenu des scripts n'est pas du HTML et ne compte pas."""

    def __init__(self, html):
        super().__init__()
        self.langue, self.titres, self.reperes, self._dans_titre = None, [], set(), False
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attributs = dict(attrs)
        if tag == "html":
            self.langue = attributs.get("lang")
        elif tag == "h1":
            self._dans_titre = True
            self.titres.append("")
        for classe in (attributs.get("class") or "").split():
            self.reperes.add((tag, classe))

    def handle_endtag(self, tag):
        if tag == "h1":
            self._dans_titre = False

    def handle_data(self, data):
        if self._dans_titre:
            self.titres[-1] += data


def demander(adresse, chemin, entetes):
    """Statut et corps, sans suivre les redirections."""
    cible = urlsplit(adresse)
    connexion = HTTPConnection(cible.hostname, cible.port, timeout=30)
    try:
        connexion.request("GET", chemin, headers=entetes)
        reponse = connexion.getresponse()
        return reponse.status, reponse.read()
    finally:
        connexion.close()


def fermee(statut, corps):
    ecarts = [] if statut == 404 else [f"répond {statut}, 404 attendu"]
    if corps:
        ecarts.append(f"envoie {len(corps)} octets, aucun attendu")
    return ecarts


def rendue(statut, corps, attendu, langue, titre):
    ecarts = [] if statut == attendu else [f"répond {statut}, {attendu} attendu"]
    page = Document(corps.decode("utf-8", "replace"))
    if page.langue != langue:
        ecarts.append(f"lang « {page.langue} », « {langue} » attendu")
    if titre not in page.titres:
        ecarts.append(f"h1 « {titre} » absent du HTML servi")
    for balise, classe, nom in (("header", "c-site-header", "en-tête"), ("footer", "c-site-footer", "pied")):
        if (balise, classe) not in page.reperes:
            ecarts.append(f"{nom} absent du HTML servi")
    return ecarts


def accueil(statut, corps):
    ecarts = [] if statut == 200 else [f"répond {statut}, 200 attendu"]
    if ("header", "c-site-header") not in Document(corps.decode("utf-8", "replace")).reperes:
        ecarts.append("en-tête absent du HTML servi")
    return ecarts


def main(adresse, api_arretee=False):
    controles = [("/", {}, accueil)]
    if not api_arretee:
        controles += [(chemin, entetes, fermee) for chemin, entetes in DEMONSTRATIONS]
    controles += [
        (chemin, {}, lambda statut, corps, attendu=(statut_attendu, langue, titre): rendue(statut, corps, *attendu))
        for chemin, statut_attendu, langue, titre in (INDISPONIBLES if api_arretee else ABSENTES)
    ]
    echec = False
    for chemin, entetes, controler in controles:
        nom = f"{chemin} (RSC)" if "RSC" in entetes else chemin
        try:
            statut, corps = demander(adresse, chemin, entetes)
            ecarts = controler(statut, corps)
        except (OSError, HTTPException) as erreur:
            statut, ecarts = None, [f"pas de réponse : {erreur}"]
        if ecarts:
            echec = True
            print(f"ÉCHEC {nom} : {' ; '.join(ecarts)}")
        else:
            print(f"OK {nom} : {statut} (production)")
    return 1 if echec else 0


if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[2:] not in ([], ["--api-arretee"]):
        print(__doc__, file=sys.stderr)
        sys.exit(2)
    sys.exit(main(sys.argv[1], api_arretee=bool(sys.argv[2:])))
