"""Lieux d'essai écrits sans le service : aucun lien court n'est créé."""

from itertools import count
from typing import Any

from apps.images.models import Image
from apps.lieux.models import Lieu, PhotoDeLieu
from apps.selections.tests.fabriques import creer_image

_numeros = count(1)


def creer_lieu(**champs: object) -> Lieu:
    numero = next(_numeros)
    valeurs: dict[str, Any] = {
        "nom": f"Lieu {numero}",
        "slug": f"lieu-{numero}",
        "adresse": f"Rue {numero}",
        "ville": "Cotonou",
        "departement": "littoral",
    }
    return Lieu.objects.create(**(valeurs | champs))


def creer_photo(lieu: Lieu, image: Image | None = None, **champs: object) -> PhotoDeLieu:
    """À la suite des autres."""
    valeurs: dict[str, Any] = {"description_fr": f"Vue {next(_numeros)}", "ordre": lieu.photos.count()}
    return PhotoDeLieu.objects.create(lieu=lieu, image=image or creer_image(), **(valeurs | champs))
