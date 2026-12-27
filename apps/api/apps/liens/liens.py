"""Liens de démonstration, préfixe « d » (voir `contrat.py`)."""

from apps.liens.contrat import Contenu, Indisponible, Texte

PREFIXE = "d"

OPEN_NATIONAL = Contenu(
    page="/demo/composants",
    fr=Texte(titre="Open National Tekken 8 — Étape 3", surtitre="Tournoi · Tekken 8"),
    en=Texte(titre="Open National Tekken 8 — Stage 3", surtitre="Tournament · Tekken 8"),
)
# Groupes visiblement faux ; aucun sur Telegram
GROUPES = {
    "wa": "https://chat.whatsapp.com/FAUX-GROUPE-DEMONSTRATION",
    "dc": "https://discord.gg/faux-groupe-demonstration",
}


def trouver(cible: str) -> Contenu | Indisponible:
    if cible == "open-national":
        return OPEN_NATIONAL
    if cible == "brouillon":
        return Indisponible.NON_PUBLIE
    return Indisponible.SUPPRIME


def joindre(cible: str, service: str) -> str | None:
    return GROUPES.get(service) if cible == "open-national" else None
