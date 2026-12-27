"""Liens courts des lieux, préfixe « l » (voir `apps.liens.contrat`). La cible est la clé du lieu.

Titre et sur-titre ne portent que le nom et la ville : le contact du responsable ne sort que par la fiche (spec 3c, § 11).
"""

import re

from apps.liens.contrat import Contenu, Indisponible, Texte

PREFIXE = "l"


def trouver(cible: str) -> Contenu | Indisponible:
    from apps.lieux.models import Lieu

    lieu = None
    if re.fullmatch("[0-9]{1,18}", cible):
        lieu = Lieu.objects.filter(pk=cible).first()
    if lieu is None:
        return Indisponible.SUPPRIME
    if not lieu.publie:
        return Indisponible.NON_PUBLIE
    return Contenu(
        page=f"/lieux/{lieu.slug}",
        fr=Texte(titre=lieu.nom, surtitre=f"Lieu · {lieu.ville}"),
        en=Texte(titre=lieu.nom, surtitre=f"Venue · {lieu.ville}"),
    )
