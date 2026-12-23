"""Faux site « en production » des tests de poids-production.py.

Usage : poids-faux-site.py <fichier du port> [défaut…]. Sans défaut, il se comporte comme attendu.
"""

import sys
from http.server import BaseHTTPRequestHandler, HTTPServer

DEFAUTS = set(sys.argv[2:])
TITRES = {"fr": "Page introuvable", "en": "Page not found"}
ENTETE = '<header class="c-site-header">FBSE</header>'
PIED = '<footer class="c-site-footer">FBSE</footer>'


def document(langue, titre, entete=ENTETE, pied=PIED):
    return f'<!DOCTYPE html><html lang="{langue}"><body>{entete}<main><h1 class="t">{titre}</h1></main>{pied}</body></html>'


def introuvable(langue):
    if "vide-rendue-par-le-navigateur" in DEFAUTS:
        # Ce que Next sert sans « global-not-found.tsx » : ni langue, ni titre, ni habillage dans le HTML
        donnees = document(langue, TITRES[langue]).replace("</", "<\\/")
        return f'<html id="__next_error__"><body><script>self.x="{donnees}"</script></body></html>'
    return document(
        "fr" if "langue" in DEFAUTS else langue,
        "404" if "titre" in DEFAUTS else TITRES[langue],
        "" if "sans-entete" in DEFAUTS else ENTETE,
        "" if "sans-pied" in DEFAUTS else PIED,
    )


class Site(BaseHTTPRequestHandler):
    def repondre(self, statut, corps=""):
        self.send_response(statut)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()
        self.wfile.write(corps.encode())

    def do_GET(self):
        chemin, rsc = self.path, self.headers.get("RSC") == "1"
        if chemin == "/":
            self.repondre(500 if "accueil" in DEFAUTS else 200, document("fr", "FBSE"))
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
            statut = 200 if "statut-introuvable" in DEFAUTS else 404
            self.repondre(statut, introuvable("en" if chemin.startswith("/en/") else "fr"))

    def log_message(self, *arguments):
        pass


serveur = HTTPServer(("127.0.0.1", 0), Site)
with open(sys.argv[1], "w", encoding="utf-8") as fichier:
    fichier.write(f"{serveur.server_port}\n")
serveur.serve_forever()
