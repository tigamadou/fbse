from typing import Any

import pytest

from apps.images.demo import photo_demo
from apps.lieux.models import Lieu, PhotoDeLieu
from apps.lieux.services import DonneesPhoto, LieuRefuse, enregistrer_lieu
from apps.lieux.tests.test_services import donnees

pytestmark = pytest.mark.django_db


def photo(numero: int = 1, **champs: Any) -> DonneesPhoto:
    valeurs: dict[str, Any] = {"image": photo_demo(numero), "description_fr": f"Salle {numero}"}
    return DonneesPhoto(**(valeurs | champs))


def relues(lieu: Lieu) -> list[tuple[int, int, str, str]]:
    return [(p.ordre, p.image_id, p.description_fr, p.description_en) for p in lieu.photos.all()]


def test_les_photos_suivent_l_ordre_donne() -> None:
    un = photo(1, description_fr="  Façade ", description_en=" Front  ")
    deux = photo(2)

    lieu = enregistrer_lieu(donnees(photos=[un, deux]))
    assert relues(lieu) == [(0, un.image.pk, "Façade", "Front"), (1, deux.image.pk, "Salle 2", "")]

    enregistrer_lieu(donnees(photos=[deux, un]), lieu)
    assert relues(lieu) == [(0, deux.image.pk, "Salle 2", ""), (1, un.image.pk, "Façade", "Front")]

    enregistrer_lieu(donnees(), lieu)
    assert relues(lieu) == []


def test_douze_photos_au_plus_et_la_meme_image_deux_fois() -> None:
    lieu = enregistrer_lieu(donnees(photos=[photo()] * 12))
    assert lieu.photos.count() == 12

    with pytest.raises(LieuRefuse, match=r"^photos : 12 au plus"):
        enregistrer_lieu(donnees(photos=[photo()] * 13), lieu)

    assert lieu.photos.count() == 12


@pytest.mark.parametrize(
    ("champ", "saisie"),
    [
        ("description_fr", {"description_fr": "  "}),
        ("description_fr", {"description_fr": "a" * 161}),
        ("description_fr", {"description_fr": "<b>Salle</b>"}),
        ("description_en", {"description_en": "a" * 161}),
        ("description_en", {"description_en": "<b>Room</b>"}),
    ],
)
def test_une_description_refusee_laisse_les_anciennes_photos(champ: str, saisie: dict[str, str]) -> None:
    lieu = enregistrer_lieu(donnees(photos=[photo()]))
    avant = relues(lieu)

    with pytest.raises(LieuRefuse, match=f"^{champ} : "):
        enregistrer_lieu(donnees(photos=[photo(2), photo(2, **saisie)]), lieu)

    assert relues(lieu) == avant
    assert PhotoDeLieu.objects.count() == 1
