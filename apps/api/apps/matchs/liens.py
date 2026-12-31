"""Liens courts des brackets, préfixe « b » (voir `apps.liens.contrat`). La cible est la clé du tournoi.

Le service des tournois les crée au code du lien « t ».
"""

import re

from apps.liens.contrat import Contenu, Indisponible, Texte

PREFIXE = "b"


def trouver(cible: str) -> Contenu | Indisponible:
    from apps.tournois.lecture import langue_du_tournoi, publies

    tournoi = None
    if re.fullmatch("[0-9]{1,18}", cible):
        tournoi = publies().filter(pk=cible).first()
    # Absent, brouillon ou aucune épreuve tirée : rien à montrer
    if tournoi is None or not tournoi.liaisons.filter(tirage_le__isnull=False).exists():
        return Indisponible.NON_PUBLIE

    jeu = tournoi.premier_jeu
    assert jeu is not None  # noqa: S101 (une épreuve est tirée)
    surtitre = f"Bracket · {jeu.nom_affiche}"
    anglais = None
    if langue_du_tournoi(tournoi, "en") == "en":
        anglais = Texte(titre=tournoi.nom_en, surtitre=surtitre)
    return Contenu(
        page=f"/tournois/{tournoi.slug}/bracket",
        fr=Texte(titre=tournoi.nom_fr, surtitre=surtitre),
        en=anglais,
    )
