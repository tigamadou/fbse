from typing import Any

from apps.chiffres.models import ChiffreCle


def creer_chiffre(**champs: object) -> ChiffreCle:
    """Une clé ne porte qu'une valeur : sans « cle », prend la première encore libre."""
    valeurs: dict[str, Any] = {"valeur": 1} | champs
    if "cle" not in valeurs:
        prises = set(ChiffreCle.objects.values_list("cle", flat=True))
        valeurs["cle"] = next(cle for cle in ChiffreCle.Cle.values if cle not in prises)
    return ChiffreCle.objects.create(**valeurs)
