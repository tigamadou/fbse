from itertools import count
from typing import Any

from apps.partenaires.models import Partenaire

_numeros = count(1)


def creer_partenaire(**champs: object) -> Partenaire:
    valeurs: dict[str, Any] = {"nom": f"Partenaire {next(_numeros)}"}
    return Partenaire.objects.create(**(valeurs | champs))
