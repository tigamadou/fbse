"""Liens courts des jeux, préfixe « g » (voir `apps.liens.contrat`). La cible est la clé du jeu."""

import re

from apps.liens.contrat import Contenu, Indisponible, Texte
from apps.liens.services import FORME_CODE

PREFIXE = "g"


def code_souhaite(code: str) -> str | None:
    """Le code du jeu en minuscules s'il a la forme d'un lien, sinon None."""
    # Forme vérifiée avant la mise en minuscules : le signe Kelvin deviendrait « k »
    return code.lower() if FORME_CODE.fullmatch(code) else None


def trouver(cible: str) -> Contenu | Indisponible:
    from apps.jeux.models import Jeu

    jeu = None
    if re.fullmatch("[0-9]{1,18}", cible):
        jeu = Jeu.objects.filter(pk=cible).first()
    if jeu is None:
        return Indisponible.SUPPRIME
    # Désactivé après ouverture, le jeu garde sa page : son QR imprimé doit toujours y mener
    if not (jeu.actif or jeu.ouvert_le):
        return Indisponible.NON_PUBLIE

    return Contenu(
        page=f"/jeux/{jeu.slug}",
        fr=Texte(titre=jeu.nom_affiche, surtitre="Jeu"),
        en=Texte(titre=jeu.nom_affiche, surtitre="Game"),
    )
