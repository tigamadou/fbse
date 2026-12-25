import pytest

from apps.communautes.demo import charger
from apps.communautes.models import Communaute

pytestmark = pytest.mark.django_db


def test_la_demonstration_se_charge_sans_les_jeux_au_prealable() -> None:
    charger()

    assert list(Communaute.objects.values_list("membres", flat=True)) == [312, 204, 148, 96, 86]


def test_la_demonstration_se_relance_sans_doublon() -> None:
    charger()
    charger()

    assert Communaute.objects.count() == 5
