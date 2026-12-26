"""Une écriture validée pendant une lecture ne mêle pas l'ancien et le nouvel état dans la réponse.

L'écriture part d'une autre connexion, au moment précis où la lecture va interroger la table visée.
"""

from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor
from typing import Any

import pytest
from django.db import connection
from django.test import Client
from django.utils import timezone

from apps.joueurs.services import DonneesJoueur, enregistrer_joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.selections.models import Selection
from apps.selections.services import DonneesResultat, enregistrer_effectif, enregistrer_resultat
from apps.selections.tests.fabriques import creer_image, creer_ligne, creer_selection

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


def equipe_avec_mineur() -> Selection:
    selection = creer_selection(slug="equipe", image=creer_image())
    creer_ligne(selection, creer_joueur(mineur=True))
    return selection


@pytest.mark.parametrize(
    ("adresse", "photo"),
    [
        ("selections", lambda reponse: reponse["selections"][0]["image"]),
        ("selections/equipe", lambda reponse: reponse["image"]),
    ],
    ids=["liste", "fiche"],
)
def test_la_sortie_d_un_mineur_pendant_la_lecture_ne_publie_pas_la_photo(
    client: Client, adresse: str, photo: Callable[[Any], object]
) -> None:
    selection = equipe_avec_mineur()

    reponse = lire_pendant(client, adresse, "selections_effectif", lambda: enregistrer_effectif(selection, []))

    assert photo(reponse) is None
    selection.refresh_from_db()
    assert selection.image is None


def test_un_resultat_de_mineur_ajoute_pendant_la_lecture_ne_le_nomme_pas(client: Client) -> None:
    selection = creer_selection(slug="equipe")

    def ajouter() -> None:
        joueur = enregistrer_joueur(DonneesJoueur(pseudo="Cachette", mineur=True, masque=False))
        mois = timezone.localdate()
        donnees = DonneesResultat(selection=selection, joueur=joueur, rang=1, competition_fr="Mondial", mois=mois)
        enregistrer_resultat(donnees)

    reponse = lire_pendant(client, "selections/equipe", "selections_resultat", ajouter)

    assert "Cachette" not in str(reponse)
    assert selection.resultats.exists()
