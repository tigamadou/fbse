import pytest

from apps.chiffres.demo import charger
from apps.chiffres.models import ChiffreCle

pytestmark = pytest.mark.django_db

# « joueurs » et « teams » sont calculés : la démonstration ne les saisit plus
MAQUETTE = {"tournois": 142, "matchs": 3274, "lieux": 57}


def valeurs() -> dict[str, int]:
    return dict(ChiffreCle.objects.values_list("cle", "valeur"))


def test_la_demonstration_saisit_les_trois_chiffres_de_la_maquette() -> None:
    charger()

    assert valeurs() == MAQUETTE


def test_la_demonstration_se_relance_sans_doublon() -> None:
    charger()
    ChiffreCle.objects.filter(cle="tournois").update(valeur=1)

    charger()

    assert valeurs() == MAQUETTE
