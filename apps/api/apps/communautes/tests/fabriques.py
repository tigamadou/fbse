from itertools import count
from typing import Any

from apps.communautes.models import Communaute
from apps.jeux.tests.fabriques import creer_jeu

_numeros = count(1)


def creer_communaute(**champs: object) -> Communaute:
    numero = next(_numeros)
    valeurs: dict[str, Any] = {
        "nom": f"Communauté {numero}",
        "sigle": f"C{numero}",
        "slug": f"communaute-{numero}",
        "ville": "Cotonou",
    }
    valeurs |= champs
    if "jeu" not in valeurs:
        valeurs["jeu"] = creer_jeu()
    return Communaute.objects.create(**valeurs)
