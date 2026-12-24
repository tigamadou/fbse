import pytest

from apps.associations.demo import charger
from apps.associations.models import Association

pytestmark = pytest.mark.django_db


def test_la_demonstration_cree_six_associations_sans_logo() -> None:
    charger()

    assert sorted(Association.objects.values_list("sigle", flat=True)) == ["AGU", "CEC", "NML", "OES", "PFC", "PGA"]
    assert not Association.objects.filter(image__isnull=False).exists()


def test_la_demonstration_se_relance_sans_doublon() -> None:
    charger()
    charger()

    assert Association.objects.count() == 6
