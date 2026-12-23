"""Fournisseurs de liens : le module `liens.py` de chaque app qui en a un (voir `contrat.py`)."""

import re
from types import ModuleType

from django.conf import settings
from django.core.exceptions import ImproperlyConfigured

from config.decouverte import modules_des_apps

# Préfixe des démonstrations, fermé hors de l'environnement local
DEMONSTRATION = "d"


def fournisseurs() -> dict[str, ModuleType]:
    par_prefixe: dict[str, ModuleType] = {}
    for module in modules_des_apps("liens"):
        prefixe = module.PREFIXE
        if not re.fullmatch("[a-z]", prefixe):
            raise ImproperlyConfigured(f"{module.__name__} : le préfixe {prefixe!r} n'est pas une lettre a-z")
        if prefixe in par_prefixe:
            raise ImproperlyConfigured(f"Préfixe {prefixe!r} déclaré deux fois")
        par_prefixe[prefixe] = module
    return par_prefixe


def interdit(prefixe: str) -> bool:
    return prefixe == DEMONSTRATION and settings.FBSE_ENV != "local"


def fournisseur(prefixe: str) -> ModuleType | None:
    return None if interdit(prefixe) else fournisseurs().get(prefixe)
