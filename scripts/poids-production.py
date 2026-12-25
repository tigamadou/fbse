"""Contrôle le site compilé, démarré avec FBSE_ENV=production.

- les démonstrations répondent 404 sans rien envoyer (porte de « src/proxy.ts ») ;
- une adresse sans page répond 404 avec un document rendu par le serveur : langue, titre, en-tête et pied ;
- un article inconnu répond 404 et l'article retiré des données de démonstration 410, avec le même document ;
- l'article publié répond 200 : une fois l'API arrêtée, le 503 répondrait aussi à une adresse qui n'existe plus ;
- l'accueil, la liste et l'article répondent 200 avec leurs contenus, en français et en anglais : une page de secours
  servie en 200 fausserait la mesure du poids. L'accueil n'a pas le message de panne et mène à un article ; la liste et
  l'article n'ont pas le message d'erreur, la liste mène à un article et l'article a son chapô.

Avec « --api-arretee », à lancer une fois l'API arrêtée : la liste et une fiche répondent 503 avec ce même document,
et l'accueil toujours 200, avec un titre de document, la présentation de la fédération, « Pourquoi nous rejoindre » et
le message court de panne.

Usage : poids-production.py <adresse> [--api-arretee]
Sorties : 0 conforme, 1 écart, 2 usage.
"""

import re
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


# Accueil API arrêtée : nom de la fédération, « Pourquoi nous rejoindre » et message court
# (dictionnaires « carrousel », « accueil-cartes » et « accueil » du site)
SECOURS = (
    (
        "/",
        "fr",
        "Fédération Béninoise des Sports Électroniques",
        "Pourquoi nous rejoindre",
        "Les actualités et les compétitions ne s’affichent pas pour le moment. Réessayez dans un instant.",
    ),
    (
        "/en",
        "en",
        "Benin Esports Federation",
        "Why join us",
        "News and competitions are not available right now. Please try again shortly.",
    ),
)
# Ces textes sont des copies : un écart peut venir d'elles autant que du site
PISTE = "libellé changé ? mettre à jour SECOURS d'après les dictionnaires « carrousel », « accueil-cartes » et « accueil »"


def bilingue(chemin, statut, francais, anglais):
    """Le même contrôle en français et en anglais : (chemin, statut, langue, h1)."""
    return ((chemin, statut, "fr", francais), (f"/en{chemin}", statut, "en", anglais))


INTROUVABLE = ("Cette page n’existe pas ou a été déplacée", "This page does not exist or has been moved")
ABSENTES = (
    *bilingue("/inconnu", 404, *INTROUVABLE),
    *bilingue("/actualites/article-inconnu", 404, *INTROUVABLE),
    *bilingue(RETIRE, 410, "Ce contenu n'existe plus", "This content no longer exists"),
)
TEMOINS = ((ARTICLE, "fr"), (f"/en{ARTICLE}", "en"))
ACCUEILS = (("/", "fr"), ("/en", "en"))
LISTES = (("/actualites", "fr"), ("/en/actualites", "en"))
# Une page de secours servie en 200 se reconnaît à sa structure, la même dans les deux langues
PISTE_SERVIE = (
    "API de la pile de mesure en échec, ou données de démonstration absentes ? "
    "sinon repère renommé dans le site : mettre à jour poids-production.py"
)
INDISPONIBLES = tuple(
    controle
    for chemin in ("/actualites", ARTICLE)
    for controle in bilingue(chemin, 503, "Page momentanément indisponible", "Page temporarily unavailable")
)


class Document(HTMLParser):
    """Ce que le serveur a réellement rendu : le contenu des scripts n'est pas du HTML et ne compte pas."""

    RELEVES = ("title", "h1", "h2", "p")

    def __init__(self, html):
        super().__init__()
        self.langue, self.reperes = None, set()
        self.textes = []  # [balise, classes, texte] de chaque élément relevé
        self.liens = []
        self._ouvert, self._dessins = None, 0
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attributs = dict(attrs)
        classes = (attributs.get("class") or "").split()
        if tag == "html":
            self.langue = attributs.get("lang")
        elif tag == "a":
            self.liens.append(attributs.get("href") or "")
        elif tag == "svg":
            self._dessins += 1
        elif tag in self.RELEVES and not self._dessins:  # le <title> d'une icône n'est pas celui de la page
            self._ouvert = [tag, classes, ""]
            self.textes.append(self._ouvert)
        for classe in classes:
            self.reperes.add((tag, classe))

    def handle_endtag(self, tag):
        if tag == "svg":
            self._dessins -= 1
        elif self._ouvert and tag == self._ouvert[0]:
            self._ouvert = None

    def handle_data(self, data):
        if self._ouvert:
            self._ouvert[2] += data

    def lire(self, balise, classe=None):
        """Les textes des éléments de ce nom, limités à ceux qui portent la classe."""
        return [texte for nom, classes, texte in self.textes if nom == balise and (classe is None or classe in classes)]

    def mene_a_un_article(self, langue):
        """La pile de mesure ne contient que les données de démonstration : tout article lié en vient."""
        fiche = f"{'/en' if langue == 'en' else ''}/actualites/[^/?#]+"
        return any(re.fullmatch(fiche, lien) for lien in self.liens)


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


def habillee(statut, page, attendu, langue):
    """Statut, langue, en-tête et pied."""
    ecarts = [] if statut == attendu else [f"répond {statut}, {attendu} attendu"]
    if page.langue != langue:
        ecarts.append(f"lang « {page.langue} », « {langue} » attendu")
    for balise, classe, nom in (("header", "c-site-header", "en-tête"), ("footer", "c-site-footer", "pied")):
        if (balise, classe) not in page.reperes:
            ecarts.append(f"{nom} absent du HTML servi")
    return ecarts


def absent(page, balise, texte):
    return [] if texte in page.lire(balise) else [f"{balise} « {texte} » absent du HTML servi"]


def rendue(statut, corps, attendu, langue, titre):
    page = Document(corps.decode("utf-8", "replace"))
    return habillee(statut, page, attendu, langue) + absent(page, "h1", titre)


def secours(statut, corps, langue, nom, rejoindre, message):
    page = Document(corps.decode("utf-8", "replace"))
    textes = absent(page, "h1", nom) + absent(page, "h2", rejoindre)
    # Avec des articles, le même h1 reste, caché : seule cette classe prouve la présentation
    if nom not in page.lire("h1", "c-hero-carousel__titre"):
        textes.append("présentation de la fédération absente du HTML servi")
    if message not in page.lire("p", "p-accueil__panne"):
        textes.append("message de panne absent du HTML servi")
    ecarts = habillee(statut, page, 200, langue) + [f"{texte} ({PISTE})" for texte in textes]
    if not any(titre.strip() for titre in page.lire("title")):
        ecarts.append("title vide ou absent")
    return ecarts


def servie(statut, corps, langue, signes):
    """Une page attendue en 200 avec son contenu ; « signes » dit ce qui trahit une page de secours."""
    page = Document(corps.decode("utf-8", "replace"))
    return habillee(statut, page, 200, langue) + [f"{signe} ({PISTE_SERVIE})" for signe in signes(page, langue)]


def erreur_servie(page):
    return ["message d'erreur servi"] if ("div", "c-error-state") in page.reperes else []


def sans_article(page, langue):
    return [] if page.mene_a_un_article(langue) else ["aucun lien vers un article"]


def accueil(page, langue):
    panne = ["message de panne servi"] if ("p", "p-accueil__panne") in page.reperes else []
    return panne + sans_article(page, langue)


def liste(page, langue):
    return erreur_servie(page) + sans_article(page, langue)


def temoin(page, langue):
    chapo = [] if ("p", "p-article__chapo") in page.reperes else ["chapô de l'article absent"]
    return erreur_servie(page) + chapo


def main(adresse, api_arretee=False):
    if api_arretee:
        controles = [
            (chemin, {}, lambda statut, corps, attendu=attendu: secours(statut, corps, *attendu))
            for chemin, *attendu in SECOURS
        ]
    else:
        controles = [
            (chemin, {}, lambda statut, corps, attendu=(langue, signes): servie(statut, corps, *attendu))
            for pages, signes in ((ACCUEILS, accueil), (LISTES, liste), (TEMOINS, temoin))
            for chemin, langue in pages
        ]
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
