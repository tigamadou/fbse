"""Une écriture validée pendant la lecture d'une page ne mêle pas l'ancien et le nouvel état dans la réponse.

L'écriture part d'une autre connexion, au moment précis où la lecture va interroger la table visée.
"""

from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor
from typing import Any

import pytest
from django.db import connection
from django.test import Client

from apps.communautes.models import Communaute
from apps.communautes.tests.fabriques import creer_communaute
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.models import JeuDuJoueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.teams.models import Team
from apps.teams.tests.fabriques import creer_passage, creer_team

pytestmark = pytest.mark.django_db(transaction=True)


def lire_pendant(client: Client, adresse: str, table: str, ecriture: Callable[[], None]) -> Any:
    """Réponse de `adresse`, `ecriture` étant validée juste avant la première lecture de `table`."""
    faites: list[bool] = []

    def ecrire() -> None:
        try:
            ecriture()
        finally:
            connection.close()

    def intercaler(executer: Callable[..., Any], sql: str, *reste: Any) -> Any:
        if not faites and f'FROM "{table}"' in sql:
            faites.append(True)
            with ThreadPoolExecutor(max_workers=1) as fil:
                fil.submit(ecrire).result()
        return executer(sql, *reste)

    with connection.execute_wrapper(intercaler):
        reponse = client.get(f"/api/v1/{adresse}")
    assert faites
    assert reponse.status_code == 200
    return reponse.json()


def test_une_communaute_creee_pendant_la_lecture_reste_hors_de_la_page(client: Client) -> None:
    jeu = creer_jeu(slug="tekken-8")

    def ajouter() -> None:
        creer_communaute(jeu=jeu)

    reponse = lire_pendant(client, "jeux/tekken-8", "communautes_communaute", ajouter)

    assert reponse["chiffres"]["communautes"] == 0
    assert reponse["communautes"] == []
    assert Communaute.objects.count() == 1


def test_une_team_creee_pendant_la_lecture_reste_hors_de_la_page(client: Client) -> None:
    jeu = creer_jeu(slug="tekken-8")

    def ajouter() -> None:
        creer_passage(creer_team([jeu]))

    reponse = lire_pendant(client, "jeux/tekken-8", "teams_team", ajouter)

    assert (reponse["chiffres"]["teams"], reponse["teams"]) == (0, [])
    assert Team.objects.count() == 1


def test_un_joueur_inscrit_pendant_la_lecture_de_la_liste_n_est_pas_compte(client: Client) -> None:
    jeu = creer_jeu()

    def ajouter() -> None:
        JeuDuJoueur.objects.create(joueur=creer_joueur(), jeu=jeu, ordre=0)

    reponse = lire_pendant(client, "jeux", "joueurs_joueur", ajouter)

    assert [j["joueurs"] for j in reponse["jeux"]] == [0]
