import pytest
from django.core.management import call_command
from django.test import Client

pytestmark = pytest.mark.django_db


def test_les_donnees_de_demonstration_remplissent_l_accueil(client: Client) -> None:
    call_command("donnees_demo")
    call_command("donnees_demo")

    accueil = client.get("/api/v1/accueil").json()

    assert {section: len(elements) for section, elements in accueil.items()} == {
        "carrousel": 5,
        "actualites": 6,
        "chiffres": 5,
        "tournois": 6,
        "jeux": 6,
        "communautes": 4,
        "associations": 6,
        "partenaires": 6,
    }
    assert not {a["slug"] for a in accueil["carrousel"]} & {a["slug"] for a in accueil["actualites"]}
    assert [jeu["image"] for jeu in accueil["jeux"]] == [None] * 6
