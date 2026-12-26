"""Une écriture validée pendant la lecture d'une page ne mêle pas l'ancien et le nouvel état dans la réponse."""

import pytest
from django.test import Client

from apps.jeux.tests.test_lecture_coherente import lire_pendant
from apps.teams.models import Team
from apps.teams.tests.fabriques import creer_team

pytestmark = pytest.mark.django_db(transaction=True)


@pytest.mark.parametrize("adresse", ["accueil", "federation"])
def test_une_team_creee_pendant_la_lecture_n_est_pas_comptee(client: Client, adresse: str) -> None:
    def ajouter() -> None:
        creer_team()

    reponse = lire_pendant(client, adresse, "teams_team", ajouter)

    assert reponse["chiffres"] == []
    assert Team.objects.count() == 1
