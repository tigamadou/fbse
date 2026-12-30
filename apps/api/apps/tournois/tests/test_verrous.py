"""Chaque écriture d'un tournoi existant réserve sa ligne dès la lecture : voir `apps.joueurs.tests.concurrence`.

L'attente seule ne suffit pas : une suppression attend la ligne tenue même sans avoir été réservée à la lecture.
"""

from collections.abc import Callable
from typing import Any

import pytest
from django.db import OperationalError, connection

from apps.joueurs.tests.concurrence import tenue
from apps.tournois.models import Tournoi
from apps.tournois.services import (
    DonneesEpreuve,
    DonneesTournoi,
    changer_statut,
    enregistrer_tournoi,
    supprimer_brouillon,
)
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db(transaction=True)


def modifier(tournoi: Tournoi) -> None:
    epreuves = [DonneesEpreuve(jeu=liaison.jeu) for liaison in tournoi.liaisons.select_related("jeu")]
    donnees = DonneesTournoi(
        nom_fr="Autre", debut=tournoi.debut, fin=tournoi.fin, lieu_fr="Salle", departement="zou", epreuves=epreuves
    )
    enregistrer_tournoi(donnees, tournoi)


@pytest.mark.parametrize(
    "ecrire",
    [modifier, lambda tournoi: changer_statut(tournoi, "a-venir"), supprimer_brouillon],
    ids=["enregistrement", "statut", "suppression"],
)
def test_une_ecriture_attend_la_ligne_des_la_lecture(ecrire: Callable[[Tournoi], object]) -> None:
    tournoi = creer_tournoi(statut=Tournoi.Statut.BROUILLON)
    avant = Tournoi.objects.values().get()
    requetes: list[str] = []

    def relever(executer: Callable[..., Any], sql: str, *reste: Any) -> Any:
        if 'tournois_tournoi"' in sql:
            requetes.append(sql)
        return executer(sql, *reste)

    with tenue(tournoi), connection.execute_wrapper(relever), pytest.raises(OperationalError, match="lock timeout"):
        ecrire(tournoi)

    # La requête bloquée est la première sur le tournoi, et c'est sa lecture
    assert [sql.split()[0] for sql in requetes] == ["SELECT"]
    assert Tournoi.objects.values().get() == avant
