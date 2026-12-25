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
