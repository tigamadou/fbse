import pytest

from apps.partenaires.demo import charger
from apps.partenaires.models import Partenaire

pytestmark = pytest.mark.django_db


def test_la_demonstration_cree_six_partenaires_sans_logo() -> None:
    charger()

    assert list(Partenaire.objects.values_list("ordre", flat=True)) == [1, 2, 3, 4, 5, 6]
    assert all(partenaire.nom.endswith("(démo)") for partenaire in Partenaire.objects.all())
    assert all(partenaire.lien.startswith("https://example.org/") for partenaire in Partenaire.objects.all())
    assert not Partenaire.objects.filter(image__isnull=False).exists()


def test_la_demonstration_se_relance_sans_doublon() -> None:
    charger()
    charger()

    assert Partenaire.objects.count() == 6
