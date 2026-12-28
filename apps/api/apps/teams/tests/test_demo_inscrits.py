from datetime import date

import pytest
from django.db import connection
from django.test.utils import CaptureQueriesContext

from apps.joueurs import demo_inscrits as demo_joueurs
from apps.teams import demo, demo_inscrits
from apps.teams.models import Passage, Team

pytestmark = pytest.mark.django_db


def test_six_teams_de_cinq_dont_une_avec_un_remplacant() -> None:
    teams = demo_inscrits.charger()

    assert [team.tag for team in teams] == [equipe.tag for equipe in demo_inscrits.EQUIPES]
    assert Team.objects.count() == 6
    actuels = [team.passages.filter(sortie=None).count() for team in teams]
    assert actuels == [6, 5, 5, 5, 5, 5]
    for team in teams:
        assert [ligne.jeu.slug for ligne in team.jeux.all()] == ["mlbb"]
        assert team.passages.filter(capitaine=True).count() == 1
        assert set(team.passages.values_list("jeu__slug", "role", "entree")) == {("mlbb", "joueur", date(2026, 1, 1))}
    alignes = Passage.objects.order_by("pk").values_list("joueur__pseudo", flat=True)
    assert list(alignes) == [inscrit.pseudo for inscrit in demo_joueurs.INSCRITS[:31]]


def test_elles_s_ajoutent_aux_teams_de_demonstration() -> None:
    demo.charger()

    demo_inscrits.charger()

    assert Team.objects.count() == 19
    for team in Team.objects.all():
        assert "ctn" not in team.nom.casefold() or team.tag == "CTN"


def test_la_relance_n_ecrit_rien() -> None:
    premieres = demo_inscrits.charger()

    with CaptureQueriesContext(connection) as requetes:
        secondes = demo_inscrits.charger()

    assert secondes == premieres
    ordres = ("INSERT", "UPDATE", "DELETE")
    assert [q["sql"] for q in requetes.captured_queries if q["sql"].lstrip().startswith(ordres)] == []
    assert Passage.objects.count() == 31
