import pytest

from apps.lieux.lecture import publies
from apps.lieux.tests.fabriques import creer_lieu

pytestmark = pytest.mark.django_db


def test_les_publies_sont_tries_par_nom() -> None:
    creer_lieu(nom="Zone")
    creer_lieu(nom="Arène")
    creer_lieu(nom="Caché", publie=False)

    assert [lieu.nom for lieu in publies()] == ["Arène", "Zone"]
