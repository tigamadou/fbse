"""Découverte des apps du projet : aucune liste centrale que deux lots modifieraient en même temps."""

from collections.abc import Iterator
from importlib import import_module
from importlib.util import find_spec
from pathlib import Path
from types import ModuleType

RACINE = Path(__file__).resolve().parent.parent / "apps"


def apps_locales(racine: Path = RACINE) -> list[str]:
    """Modules des apps : un dossier de `apps/` qui contient un `apps.py`."""
    return sorted(f"apps.{fichier.parent.name}" for fichier in racine.glob("*/apps.py"))


def modules_des_apps(nom: str) -> Iterator[ModuleType]:
    """Module `nom` (`urls`, `demo`…) de chaque app qui en possède un."""
    for app in apps_locales():
        if find_spec(f"{app}.{nom}") is not None:
            yield import_module(f"{app}.{nom}")
