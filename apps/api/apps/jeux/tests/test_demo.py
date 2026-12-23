import pytest

from apps.images.models import Image
from apps.jeux.demo import charger
from apps.jeux.models import Jeu

pytestmark = pytest.mark.django_db


def test_la_demonstration_cree_six_jeux_actifs_sans_image() -> None:
    charger()

    assert list(Jeu.objects.values_list("code", flat=True)) == ["TK8", "SF6", "FC27", "eFB", "CR", "MLBB"]
    assert not Jeu.objects.filter(actif=False).exists()
    assert not Jeu.objects.filter(image__isnull=False).exists()
    assert not Image.objects.exists()


def test_la_demonstration_se_relance_sans_doublon() -> None:
    charger()
    charger()

    assert Jeu.objects.count() == 6
