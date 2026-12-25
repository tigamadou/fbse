from itertools import count
from typing import Any

from django.utils import timezone

from apps.jeux.models import Jeu

_numeros = count(1)


def creer_jeu(**champs: object) -> Jeu:
    """Un jeu actif est un jeu ouvert ; `actif=False` en donne un jamais activé. Aucun lien court n'est créé."""
    numero = next(_numeros)
    valeurs: dict[str, Any] = {"nom": f"Jeu {numero}", "code": f"J{numero}", "slug": f"jeu-{numero}"}
    valeurs |= champs
    if valeurs.get("actif", True):
        valeurs.setdefault("ouvert_le", timezone.now())
    return Jeu.objects.create(**valeurs)
