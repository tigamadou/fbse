import pytest

from apps.chiffres.demo import charger
from apps.chiffres.models import ChiffreCle

pytestmark = pytest.mark.django_db

MAQUETTE = {"joueurs": 4812, "teams": 386, "tournois": 142, "matchs": 3274, "lieux": 57}


def valeurs() -> dict[str, int]:
    return dict(ChiffreCle.objects.values_list("cle", "valeur"))


def test_la_demonstration_saisit_les_cinq_chiffres_de_la_maquette() -> None:
    charger()

    assert valeurs() == MAQUETTE


def test_la_demonstration_se_relance_sans_doublon() -> None:
    charger()
    ChiffreCle.objects.filter(cle="joueurs").update(valeur=1)

    charger()

    assert valeurs() == MAQUETTE
