"""Lieux d'essai écrits sans le service : aucun lien court n'est créé."""

from itertools import count
from typing import Any

from apps.lieux.models import Lieu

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
