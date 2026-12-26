import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.joueurs.tests.fabriques import creer_joueur
from apps.selections.models import Selection
from apps.selections.tests.fabriques import (
    creer_echeance,
    creer_image,
    creer_ligne,
    creer_resultat,
    creer_selection,
)

pytestmark = pytest.mark.django_db


def remplir(slug: str, fois: int) -> Selection:
    """`fois` sélections, chacune avec `fois` joueurs avec photo, échéances et résultats."""
    selections = [creer_selection(slug=f"{slug}-{rang}", image=creer_image()) for rang in range(fois)]
    for selection in selections:
        for _ in range(fois):
            joueur = creer_joueur(image=creer_image(), prenom="Hermann", nom="Zannou")
            creer_ligne(selection, joueur)
            creer_resultat(selection, joueur=joueur)
            creer_echeance(selections)
            selection.staff.create(nom="Prénom Nom", role_fr="Coach")
    return selections[0]


def nombre_de_requetes(client: Client, adresse: str) -> int:
    with CaptureQueriesContext(connection) as requetes:
        assert client.get(adresse).status_code == 200
    return len(requetes)


def test_le_nombre_de_requetes_ne_depend_pas_du_volume(client: Client) -> None:
    premiere = remplir("un", 1)
    adresses = ["/api/v1/selections?langue=en", f"/api/v1/selections/{premiere.slug}?langue=en"]
    avec_un = [nombre_de_requetes(client, adresse) for adresse in adresses]

    remplir("trois", 3)
    for _ in range(3):
        joueur = creer_joueur(image=creer_image(), prenom="Hermann", nom="Zannou")
        creer_ligne(premiere, joueur)
        creer_resultat(premiere, joueur=joueur)
        creer_echeance([premiere])

    assert [nombre_de_requetes(client, adresse) for adresse in adresses] == avec_un
