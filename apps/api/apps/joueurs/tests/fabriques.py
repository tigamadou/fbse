from itertools import count
from typing import Any

from apps.joueurs.models import Joueur

_numeros = count(1)


def creer_joueur(**champs: object) -> Joueur:
    numero = next(_numeros)
    valeurs: dict[str, Any] = {"pseudo": f"joueur-{numero}", "slug": f"joueur-{numero}", "mineur": False}
    return Joueur.objects.create(**(valeurs | champs))
