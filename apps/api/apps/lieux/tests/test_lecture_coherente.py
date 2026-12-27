"""Une photo ajoutée pendant la lecture d'une page ne s'y mêle pas."""

import pytest
from django.test import Client

from apps.jeux.tests.test_lecture_coherente import lire_pendant
from apps.lieux.models import PhotoDeLieu
from apps.lieux.tests.fabriques import creer_lieu, creer_photo
from apps.selections.tests.fabriques import creer_image

pytestmark = pytest.mark.django_db(transaction=True)


@pytest.mark.parametrize("adresse", ["lieux", "lieux/salle"])
def test_une_photo_ajoutee_pendant_la_lecture_reste_hors_de_la_page(client: Client, adresse: str) -> None:
    lieu = creer_lieu(slug="salle")
    image = creer_image()

    def ajouter() -> None:
        creer_photo(lieu, image)

    reponse = lire_pendant(client, adresse, "lieux_photodelieu", ajouter)

    photos = reponse["photos"] if "photos" in reponse else reponse["lieux"][0]["photo"]
    assert not photos
    assert PhotoDeLieu.objects.count() == 1
