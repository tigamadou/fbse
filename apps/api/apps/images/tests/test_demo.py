import pytest
from django.core.files.storage import storages

from apps.images.demo import charger, photo_demo
from apps.images.models import Image
from apps.images.tests.fabriques import cles_du_bucket

pytestmark = pytest.mark.django_db


def numeros() -> list[int | None]:
    return list(Image.objects.order_by("cle_demo").values_list("cle_demo", flat=True))


def test_les_cinq_photos_se_chargent() -> None:
    charger()

    assert numeros() == [1, 2, 3, 4, 5]


def test_une_seule_image_par_numero() -> None:
    premiere = photo_demo(1)
    avant = cles_du_bucket()

    assert photo_demo(1).pk == premiere.pk
    assert Image.objects.count() == 1
    assert cles_du_bucket() == avant


def test_relancable() -> None:
    charger()
    charger()

    assert numeros() == [1, 2, 3, 4, 5]


@pytest.mark.parametrize("numero", [0, 6])
def test_un_numero_hors_liste_est_refuse(numero: int) -> None:
    with pytest.raises(ValueError, match="1 à 5"):
        photo_demo(numero)

    assert Image.objects.count() == 0


def test_les_photos_tiennent_dans_le_budget() -> None:
    charger()

    for image in Image.objects.all():
        for largeur in (768, 1200):
            assert storages["public"].size(f"{image.dossier}/{largeur}.webp") <= 120 * 1024, (image.cle_demo, largeur)
        assert storages["public"].size(f"{image.dossier}/partage.jpg") <= 300 * 1024, image.cle_demo
