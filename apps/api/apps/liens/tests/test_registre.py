import pytest
from django.core.exceptions import ImproperlyConfigured
from pytest_django import Settings

from apps.liens import registre
from apps.liens.tests.conftest import Declarer


def test_un_prefixe_declare_deux_fois_est_refuse(declarer: Declarer) -> None:
    declarer("t", "t")

    with pytest.raises(ImproperlyConfigured, match="deux fois"):
        registre.fournisseurs()


@pytest.mark.parametrize("prefixe", ["tt", "T", "1"])
def test_un_prefixe_qui_n_est_pas_une_lettre_est_refuse(declarer: Declarer, prefixe: str) -> None:
    declarer(prefixe)

    with pytest.raises(ImproperlyConfigured, match="lettre"):
        registre.fournisseurs()


def test_les_prefixes_du_projet_sont_coherents() -> None:
    assert "d" in registre.fournisseurs()
    assert registre.fournisseur("d") is not None
    assert registre.fournisseur("z") is None


def test_d_est_ferme_hors_local(settings: Settings) -> None:
    settings.FBSE_ENV = "production"

    assert registre.fournisseur("d") is None
