"""Découverte des apps du projet : aucune liste centrale que deux lots modifieraient en même temps."""

from collections.abc import Iterable, Iterator
from importlib import import_module
from importlib.util import find_spec
from pathlib import Path
from types import ModuleType

from django.core.exceptions import ImproperlyConfigured

RACINE = Path(__file__).resolve().parent.parent / "apps"


def apps_locales(racine: Path = RACINE) -> list[str]:
    """Modules des apps : un dossier de `apps/` qui contient un `apps.py`."""
    return sorted(f"apps.{fichier.parent.name}" for fichier in racine.glob("*/apps.py"))


def modules_des_apps(nom: str) -> Iterator[ModuleType]:
    """Module `nom` (`urls`, `demo`…) de chaque app qui en possède un."""
    for app in apps_locales():
        if find_spec(f"{app}.{nom}") is not None:
            yield import_module(f"{app}.{nom}")


def planification_periodique(modules: Iterable[ModuleType] | None = None) -> dict[str, dict[str, object]]:
    """Fusion des `PLANIFICATION` des modules `periodique.py`, pour `CELERY_BEAT_SCHEDULE`."""
    planification: dict[str, dict[str, object]] = {}
    for module in modules_des_apps("periodique") if modules is None else modules:
        app = module.__name__.split(".")[-2]
        for cle, entree in module.PLANIFICATION.items():
            if not cle.startswith(f"{app}-"):
                raise ImproperlyConfigured(f"Tâche périodique {cle!r} : la clé doit commencer par « {app}- »")
            if cle in planification:
                raise ImproperlyConfigured(f"Tâche périodique {cle!r} déclarée deux fois")
            planification[cle] = entree
    return planification
