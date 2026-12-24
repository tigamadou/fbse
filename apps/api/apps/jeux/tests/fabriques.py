from itertools import count
from typing import Any

from apps.jeux.models import Jeu

_numeros = count(1)


def creer_jeu(**champs: object) -> Jeu:
    numero = next(_numeros)
    valeurs: dict[str, Any] = {"nom": f"Jeu {numero}", "code": f"J{numero}", "slug": f"jeu-{numero}"}
    return Jeu.objects.create(**(valeurs | champs))
