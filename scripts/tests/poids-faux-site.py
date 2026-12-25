"""Faux site « en production » des tests de poids-production.py.

Usage : poids-faux-site.py <fichier du port> [défaut…]. Sans défaut, il se comporte comme attendu.
« api-arretee » n'est pas un défaut : la liste et les fiches répondent alors 503, et l'accueil sert sa page de
secours.
"""

import sys
from http.server import BaseHTTPRequestHandler, HTTPServer

DEFAUTS = set(sys.argv[2:])
TITRES = {"fr": "Cette page n’existe pas ou a été déplacée", "en": "This page does not exist or has been moved"}
SUPPRIMES = {"fr": "Ce contenu n&#x27;existe plus", "en": "This content no longer exists"}
INDISPONIBLES = {"fr": "Page momentanément indisponible", "en": "Page temporarily unavailable"}
RETIRE = "/actualites/ancien-appel-aux-benevoles"
ARTICLE = "/actualites/la-selection-tekken-devoilee-pour-les-championnats-dafrique"
# Accueil en panne : nom de la fédération, « Pourquoi nous rejoindre » et message court
SECOURS = {
    "fr": (
        "Fédération Béninoise des Sports Électroniques",
        "Pourquoi nous rejoindre",
        "Les actualités et les compétitions ne s’affichent pas pour le moment. Réessayez dans un instant.",
    ),
    "en": (
        "Benin Esports Federation",
        "Why join us",
        "News and competitions are not available right now. Please try again shortly.",
    ),
}
ENTETE = '<header class="c-site-header">FBSE</header>'
PIED = '<footer class="c-site-footer">FBSE</footer>'
ERREUR = '<div class="c-error-state"><h2 class="c-error-state__titre">Panne</h2></div>'
CHAPO = '<p class="p-article__chapo">Chapô</p>'


def document(langue, titre, entete=ENTETE, pied=PIED, corps=""):
    return f'<!DOCTYPE html><html lang="{langue}"><body>{entete}<main><h1 class="t">{titre}</h1>{corps}</main>{pied}</body></html>'


def lien_article(langue):
    return f'<a href="{"/en" if langue == "en" else ""}{ARTICLE}">La sélection</a>'


def accueil(langue):
    """L'accueil API en marche ; chaque défaut en fait une page de secours, entière ou en partie."""
    if "accueil-secours" in DEFAUTS:
        return secours(langue)
    # Le lien vers la liste, présent même en panne, n'est pas celui d'un article
    corps = f'<a href="{"/en" if langue == "en" else ""}/actualites">Toutes</a>'
    if "accueil-sans-article" not in DEFAUTS:
        corps += lien_article(langue)
    if "accueil-panne" in DEFAUTS:
        corps += f'<p class="p-accueil__panne l-container">{SECOURS[langue][2]}</p>'
    return document(langue, "FBSE", corps=corps)


def liste(langue):
    corps = "" if "liste-sans-article" in DEFAUTS else lien_article(langue)
    return document(langue, "Actualités", corps=corps + (ERREUR if "liste-en-panne" in DEFAUTS else ""))


def article(langue):
    corps = "" if "article-sans-chapo" in DEFAUTS else CHAPO
    corps += ERREUR if "article-en-panne" in DEFAUTS else ""
    return document("fr" if "langue" in DEFAUTS else langue, "La sélection", corps=corps)


def rendu(langue, titres):
    if "vide-rendue-par-le-navigateur" in DEFAUTS:
        # Ce que Next sert sans « global-not-found.tsx » : ni langue, ni titre, ni habillage dans le HTML
        donnees = document(langue, titres[langue]).replace("</", "<\\/")
        return f'<html id="__next_error__"><body><script>self.x="{donnees}"</script></body></html>'
    return document(
        "fr" if "langue" in DEFAUTS else langue,
        "404" if "titre" in DEFAUTS else titres[langue],
        "" if "sans-entete" in DEFAUTS else ENTETE,
        "" if "sans-pied" in DEFAUTS else PIED,
    )


def secours(langue):
    """L'accueil API arrêtée ; chaque défaut en retire un élément."""
    nom, rejoindre, message = SECOURS[langue]
    titre = "" if "title-vide" in DEFAUTS else "FBSE"
    tete = "" if "sans-title" in DEFAUTS else f"<title>{titre}</title>"
    # Sans la présentation, le carrousel garde un h1 au même nom, caché visuellement
    classe = "u-sr-only" if "sans-presentation" in DEFAUTS else "c-hero-carousel__titre"
    h1 = "" if "sans-h1" in DEFAUTS else f'<h1 class="{classe}">{nom}</h1>'
    bloc = "" if "sans-rejoindre" in DEFAUTS else f'<h2 class="c-join-benefits__titre">{rejoindre}</h2>'
    panne = "" if "sans-message" in DEFAUTS else f'<p class="p-accueil__panne l-container">{message}</p>'
    # Un <title> d'icône n'est pas celui de la page
    entete = "" if "sans-entete" in DEFAUTS else ENTETE
    pied = "" if "sans-pied" in DEFAUTS else PIED
    corps = f"{entete}<svg><title>icône</title></svg><main>{h1}{panne}{bloc}</main>{pied}"
    langue = "fr" if "langue" in DEFAUTS else langue
    return f'<!DOCTYPE html><html lang="{langue}"><head>{tete}</head><body>{corps}</body></html>'


class Site(BaseHTTPRequestHandler):
    def repondre(self, statut, corps=""):
        self.send_response(statut)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()
        self.wfile.write(corps.encode())

    def do_GET(self):
        chemin, rsc = self.path, self.headers.get("RSC") == "1"
        if chemin in ("/", "/en"):
            langue = "en" if chemin == "/en" else "fr"
            corps = secours(langue) if "api-arretee" in DEFAUTS else accueil(langue)
            self.repondre(500 if "accueil" in DEFAUTS else 200, corps)
        elif "/demo/" in chemin:
            if "demo-ouverte" in DEFAUTS or (rsc and "rsc-ouverte" in DEFAUTS):
                self.repondre(200, '<div class="c-demo">démonstration</div>')
            elif "demo-envoyee" in DEFAUTS:
                self.repondre(404, '<div class="c-demo">démonstration</div>')
            elif "redirection" in DEFAUTS and chemin.startswith("/fr/"):
                self.repondre(308)
            else:
                self.repondre(404)
        else:
            self.fiche("en" if chemin.startswith("/en/") else "fr", chemin.removeprefix("/en"))

    def fiche(self, langue, chemin):
        actualites = chemin == "/actualites" or chemin.startswith("/actualites/")
        if actualites and "api-arretee" in DEFAUTS:
            statut = 200 if "panne-ignoree" in DEFAUTS else 503
            self.repondre(statut, rendu(langue, INDISPONIBLES))
        elif chemin == "/actualites":
            self.repondre(200, liste(langue))
        elif chemin == ARTICLE:
            # Renommé : l'ancienne adresse n'existe plus, ce que la panne ne montrerait pas
            if "article-renomme" in DEFAUTS:
                self.repondre(404, rendu(langue, TITRES))
            else:
                self.repondre(200, article(langue))
        elif chemin == RETIRE:
            if "retire-oublie" in DEFAUTS:
                self.repondre(404, rendu(langue, TITRES))
            else:
                self.repondre(410, rendu(langue, SUPPRIMES))
        else:
            defaut = "article-inconnu-present" if actualites else "statut-introuvable"
            self.repondre(200 if defaut in DEFAUTS else 404, rendu(langue, TITRES))

    def log_message(self, *arguments):
        pass


serveur = HTTPServer(("127.0.0.1", 0), Site)
with open(sys.argv[1], "w", encoding="utf-8") as fichier:
    fichier.write(f"{serveur.server_port}\n")
serveur.serve_forever()
