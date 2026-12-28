"""Liens courts des communautés, préfixe « k » (voir `apps.liens.contrat`). La cible est la clé de la communauté."""

import re

from apps.liens.contrat import Contenu, Indisponible, Texte
from apps.liens.services import FORME_CODE

PREFIXE = "k"
CIBLE = re.compile("[0-9]{1,18}")


def code_souhaite(sigle: str) -> str | None:
    """Le sigle en minuscules s'il a la forme d'un code de lien, sinon None."""
    # Forme vérifiée avant la mise en minuscules : le signe Kelvin deviendrait « k »
    return sigle.lower() if FORME_CODE.fullmatch(sigle) else None


def trouver(cible: str) -> Contenu | Indisponible:
    from apps.communautes.lecture import publiees

    communaute = publiees().filter(pk=cible).first() if CIBLE.fullmatch(cible) else None
    # Jamais « supprimé » : une communauté se dépublie
    if communaute is None:
        return Indisponible.NON_PUBLIE
    return Contenu(
        page=f"/communautes/{communaute.slug}",
        fr=Texte(titre=communaute.nom, surtitre="Communauté"),
        en=Texte(titre=communaute.nom, surtitre="Community"),
    )


def joindre(cible: str, service: str) -> str | None:
    """L'adresse du groupe, seulement pour un lien contrôlé d'une communauté publiée.

    Seule barrière contre un lien non contrôlé : `apps.liens` ne lit pas la date.
    """
    from apps.communautes.lecture import publiees
    from apps.communautes.models import LienDeJonction

    if not CIBLE.fullmatch(cible):
        return None
    controles = LienDeJonction.objects.filter(
        communaute__in=publiees().filter(pk=cible), service=service, controle_le__isnull=False
    )
    return controles.values_list("adresse", flat=True).first()
