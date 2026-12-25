"""Les écritures simultanées passent l'une après l'autre : voir `apps.joueurs.tests.concurrence`."""

from datetime import date

import pytest
from django.db import OperationalError

from apps.joueurs.tests.concurrence import tenue
from apps.teams.models import Passage
from apps.teams.services import DonneesPassage, DonneesTeam, enregistrer_passage, enregistrer_team
from apps.teams.tests.fabriques import creer_passage, creer_team

pytestmark = pytest.mark.django_db(transaction=True)


def test_la_modification_d_une_team_attend_son_verrou() -> None:
    team = creer_team(nom="Titans")

    with tenue(team), pytest.raises(OperationalError, match="lock timeout"):
        enregistrer_team(DonneesTeam(nom="Autres", tag=team.tag, ville="Cotonou", departement="littoral"), team)

    team.refresh_from_db()
    assert team.nom == "Titans"


@pytest.mark.parametrize("ligne", ["team", "joueur", "passage"])
def test_un_passage_attend_chaque_ligne(ligne: str) -> None:
    passage = creer_passage()
    tenues = {"team": passage.team, "joueur": passage.joueur, "passage": passage}
    donnees = DonneesPassage(
        team=passage.team, joueur=passage.joueur, role="manager", entree=date(2025, 1, 1), sortie=date(2025, 2, 1)
    )

    with tenue(tenues[ligne]), pytest.raises(OperationalError, match="lock timeout"):
        enregistrer_passage(donnees, passage)

    assert Passage.objects.get().sortie is None
