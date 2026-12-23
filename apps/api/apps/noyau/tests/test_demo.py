import types

import pytest
from django.contrib.auth import get_user_model
from django.core.management import CommandError, call_command
from pytest_django import Settings


@pytest.fixture
def module_demo(monkeypatch: pytest.MonkeyPatch) -> types.ModuleType:
    module = types.ModuleType("demo")
    modele = get_user_model()
    module.charger = lambda: modele.objects.get_or_create(email="demo@fbse.test")  # type: ignore[attr-defined]
    monkeypatch.setattr("apps.noyau.management.commands.donnees_demo.modules_demo", lambda: [module])
    return module


@pytest.mark.django_db
def test_donnees_demo_peut_etre_relancee(module_demo: types.ModuleType) -> None:
    call_command("donnees_demo")
    call_command("donnees_demo")

    assert get_user_model().objects.filter(email="demo@fbse.test").count() == 1


@pytest.mark.django_db
def test_une_erreur_annule_tout(module_demo: types.ModuleType, monkeypatch: pytest.MonkeyPatch) -> None:
    def en_panne() -> None:
        raise RuntimeError("panne")

    module_en_panne = types.ModuleType("demo")
    module_en_panne.charger = en_panne  # type: ignore[attr-defined]
    monkeypatch.setattr(
        "apps.noyau.management.commands.donnees_demo.modules_demo", lambda: [module_demo, module_en_panne]
    )

    with pytest.raises(RuntimeError):
        call_command("donnees_demo")

    assert not get_user_model().objects.exists()


@pytest.mark.django_db
def test_refusee_hors_local(module_demo: types.ModuleType, settings: Settings) -> None:
    settings.FBSE_ENV = "production"

    with pytest.raises(CommandError):
        call_command("donnees_demo")


@pytest.mark.django_db
def test_les_donnees_reelles_du_projet_se_chargent() -> None:
    call_command("donnees_demo")
