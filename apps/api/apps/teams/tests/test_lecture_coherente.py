"""Une écriture validée pendant la lecture d'une page ne mêle pas l'ancien et le nouvel état dans la réponse."""

from datetime import date

import pytest
from django.test import Client

from apps.jeux.tests.test_lecture_coherente import lire_pendant
from apps.joueurs.models import Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.teams.tests.donnees import passer
from apps.teams.tests.fabriques import creer_team

pytestmark = pytest.mark.django_db(transaction=True)


def test_un_membre_masque_pendant_la_lecture_n_est_retenu_qu_ensuite(client: Client) -> None:
    joueur = creer_joueur(slug="nado")
    passer(creer_team(slug="t"), joueur, date(2024, 1, 1))

    def masquer() -> None:
        Joueur.objects.filter(pk=joueur.pk).update(masque=True)

    pendant = lire_pendant(client, "teams/t", "teams_passage", masquer)
    apres = client.get("/api/v1/teams/t").json()

    assert (len(pendant["effectif"]), pendant["non_affiches"]) == (1, 0)
    assert (apres["effectif"], apres["non_affiches"]) == ([], 1)
