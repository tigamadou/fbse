from pathlib import Path
from types import ModuleType

import pytest
from django.conf import settings
from django.core.exceptions import ImproperlyConfigured

from config import celery_app
from config.decouverte import planification_periodique


def module(app: str, *cles: str) -> ModuleType:
    """Un `periodique.py` fabriqué pour l'app donnée."""
    fabrique = ModuleType(f"apps.{app}.periodique")
    vars(fabrique)["PLANIFICATION"] = {cle: {"task": f"apps.{app}.tasks.tache", "schedule": 60} for cle in cles}
    return fabrique


def test_fusionne_les_planifications() -> None:
    planification = planification_periodique([module("un", "un-a", "un-b"), module("deux", "deux-a")])

    assert sorted(planification) == ["deux-a", "un-a", "un-b"]
    assert planification["deux-a"]["task"] == "apps.deux.tasks.tache"


def test_cle_sans_prefixe_refusee() -> None:
    with pytest.raises(ImproperlyConfigured, match="purge"):
        planification_periodique([module("un", "purge")])


def test_cle_en_double_refusee() -> None:
    with pytest.raises(ImproperlyConfigured, match="un-a"):
        planification_periodique([module("un", "un-a"), module("un", "un-a")])


def test_chaque_tache_planifiee_existe() -> None:
    celery_app.loader.import_default_modules()

    assert "courriel-reprise" in settings.CELERY_BEAT_SCHEDULE
    for entree in settings.CELERY_BEAT_SCHEDULE.values():
        assert entree["task"] in celery_app.tasks


def test_etat_de_beat_hors_du_depot() -> None:
    etat = Path(celery_app.conf.beat_schedule_filename)

    assert etat.is_absolute()
    assert not etat.is_relative_to(settings.BASE_DIR)
