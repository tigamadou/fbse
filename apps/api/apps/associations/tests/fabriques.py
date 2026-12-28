from itertools import count
from typing import Any

from apps.associations.models import Association

_numeros = count(1)


def creer_association(**champs: object) -> Association:
    numero = next(_numeros)
    valeurs: dict[str, Any] = {
        "nom": f"Association {numero}",
        "sigle": f"A{numero}",
        "slug": f"association-{numero}",
        "ville": "Cotonou",
        "departement": "littoral",
    }
    return Association.objects.create(**(valeurs | champs))
