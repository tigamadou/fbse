"""Contenus traduits : un champ par langue, suffixé _fr et _en. Le français fait foi."""

from collections.abc import Sequence
from typing import Literal, get_args

from drf_spectacular.utils import OpenApiParameter
from rest_framework.exceptions import ValidationError
from rest_framework.request import Request

Langue = Literal["fr", "en"]

# À reprendre dans extend_schema par les vues qui appellent lire_langue
PARAMETRE_LANGUE = OpenApiParameter("langue", str, enum=list(get_args(Langue)), description="Français à défaut")


def lire_langue(request: Request) -> Langue:
    """Langue demandée par ?langue=, le français à défaut. Toute autre valeur donne une réponse 400."""
    valeur = request.query_params.get("langue", "fr")
    if valeur == "fr":
        return "fr"
    if valeur == "en":
        return "en"
    raise ValidationError({"langue": ["Langue inconnue : « fr » ou « en »."]})


def _rempli(valeur: object) -> bool:
    return bool(valeur.strip() if isinstance(valeur, str) else valeur)


def langue_servie(objet: object, champs: Sequence[str], langue: Langue) -> Langue:
    """« en » seulement si chaque champ rempli en français l'est aussi en anglais : jamais de page à moitié traduite."""
    if langue == "en" and all(
        _rempli(getattr(objet, f"{champ}_en")) or not _rempli(getattr(objet, f"{champ}_fr")) for champ in champs
    ):
        return "en"
    return "fr"


def traduit(objet: object, champ: str, servie: Langue) -> str:
    """Texte du champ dans la langue servie ; chaîne vide s'il est absent."""
    valeur: str | None = getattr(objet, f"{champ}_{servie}")
    return "" if valeur is None else valeur
