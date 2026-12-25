"""Liens courts des joueurs, préfixe « j » (voir `apps.liens.contrat`). La cible est la clé du joueur."""

import re

from apps.liens.contrat import Contenu, Indisponible, Texte
from apps.liens.services import FORME_CODE

PREFIXE = "j"


def code_souhaite(valeur: str) -> str | None:
    """`valeur` en minuscules si elle a la forme d'un code de lien, sinon None."""
    # Forme vérifiée avant la mise en minuscules : le signe Kelvin deviendrait « k »
    return valeur.lower() if FORME_CODE.fullmatch(valeur) else None


def trouver(cible: str) -> Contenu | Indisponible:
    from apps.joueurs.lecture import affichables

    joueur = None
    if re.fullmatch("[0-9]{1,18}", cible):
        joueur = affichables().filter(pk=cible).first()
    # Jamais « supprimé » : la réponse dirait qu'un joueur a existé
    if joueur is None:
        return Indisponible.NON_PUBLIE

    departement = f" · {joueur.get_departement_display()}" if joueur.departement else ""
    return Contenu(
        page=f"/joueurs/{joueur.slug}",
        fr=Texte(titre=joueur.pseudo, surtitre=f"Profil joueur{departement}"),
        en=Texte(titre=joueur.pseudo, surtitre=f"Player profile{departement}"),
    )
