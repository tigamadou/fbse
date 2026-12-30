import pytest

from apps.chiffres.demo import charger
from apps.chiffres.models import ChiffreCle

pytestmark = pytest.mark.django_db

# « joueurs », « teams », « tournois » et « lieux » sont calculés : la démonstration ne les saisit plus
MAQUETTE = {"matchs": 3274}


def valeurs() -> dict[str, int]:
    return dict(ChiffreCle.objects.values_list("cle", "valeur"))


def test_la_demonstration_saisit_le_chiffre_de_la_maquette() -> None:
    charger()

    assert valeurs() == MAQUETTE


def test_la_demonstration_se_relance_sans_doublon() -> None:
    charger()
    ChiffreCle.objects.filter(cle="matchs").update(valeur=1)

    charger()

    assert valeurs() == MAQUETTE
