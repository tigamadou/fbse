"""Liens courts des tournois, préfixe « t » (voir `apps.liens.contrat`). La cible est la clé du tournoi."""

import re

from apps.liens.contrat import Contenu, Indisponible, Texte
from apps.liens.services import FORME_CODE

PREFIXE = "t"


def code_souhaite(code: str) -> str | None:
    """Le code en minuscules s'il a la forme d'un lien, sinon None."""
    # Forme vérifiée avant la mise en minuscules : le signe Kelvin deviendrait « k »
    return code.lower() if FORME_CODE.fullmatch(code) else None


def trouver(cible: str) -> Contenu | Indisponible:
    from apps.tournois.lecture import langue_du_tournoi, publies

    tournoi = None
    if re.fullmatch("[0-9]{1,18}", cible):
        tournoi = publies().filter(pk=cible).first()
    # Absent compris : seul un brouillon se supprime, il ne doit jamais se dire « supprimé »
    if tournoi is None:
        return Indisponible.NON_PUBLIE

    jeu = tournoi.premier_jeu
    suite = "" if jeu is None else f" · {jeu.nom_affiche}"
    anglais = None
    if langue_du_tournoi(tournoi, "en") == "en":
        anglais = Texte(titre=tournoi.nom_en, surtitre=f"Tournament{suite}")
    return Contenu(
        page=f"/tournois/{tournoi.slug}",
        fr=Texte(titre=tournoi.nom_fr, surtitre=f"Tournoi{suite}"),
        en=anglais,
    )
