"""Un lien daté pendant la lecture d'une page ne s'y mêle pas."""

import pytest
from django.test import Client

from apps.communautes.models import LienDeJonction
from apps.communautes.tests.fabriques import creer_communaute, creer_lien_de_jonction
from apps.jeux.tests.test_lecture_coherente import lire_pendant

pytestmark = pytest.mark.django_db(transaction=True)


@pytest.mark.parametrize("adresse", ["communautes", "communautes/ici"])
def test_un_lien_ajoute_pendant_la_lecture_reste_hors_de_la_page(client: Client, adresse: str) -> None:
    communaute = creer_communaute(slug="ici")

    def ajouter() -> None:
        creer_lien_de_jonction(communaute)

    reponse = lire_pendant(client, adresse, "communautes_liendejonction", ajouter)

    servis = reponse["liens"] if "liens" in reponse else reponse["communautes"][0]["plateformes"]
    assert servis == []
    assert LienDeJonction.objects.count() == 1
