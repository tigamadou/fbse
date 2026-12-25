from datetime import date
from typing import Any

import pytest
from django.db import DataError, IntegrityError, transaction
from django.db.models import ProtectedError

from apps.associations.models import Association
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.tests.fabriques import creer_joueur
from apps.teams.models import JeuDeLaTeam, Passage, Team
from apps.teams.tests.fabriques import creer_passage, creer_team

pytestmark = pytest.mark.django_db


def mois(numero: int) -> date:
    return date(2025, numero, 1)


@pytest.mark.parametrize(
    ("champs", "contrainte"),
    [
        ({"tag": "A"}, "teams_tag_forme"),
        ({"tag": "ctn"}, "teams_tag_forme"),
        ({"tag": "ÉTÉ"}, "teams_tag_forme"),
        ({"tag": "AB-C"}, "teams_tag_forme"),
        ({"departement": ""}, "teams_departement_connu"),
        ({"nom": ""}, "teams_nom_rempli"),
        ({"slug": ""}, "teams_slug_rempli"),
        ({"ville": ""}, "teams_ville_remplie"),
        ({"creation": date(2025, 1, 2)}, "teams_creation_au_mois"),
    ],
)
def test_la_base_refuse_une_team(champs: dict[str, Any], contrainte: str) -> None:
    with pytest.raises(IntegrityError, match=contrainte), transaction.atomic():
        creer_team(**champs)


def test_un_tag_ne_depasse_pas_cinq_caracteres() -> None:
    with pytest.raises(DataError), transaction.atomic():
        creer_team(tag="ABCDEF")


def test_un_tag_est_unique() -> None:
    creer_team(tag="CTN")

    with pytest.raises(IntegrityError, match="teams_tag_unique"), transaction.atomic():
        creer_team(tag="CTN")


def test_les_jeux_d_une_team() -> None:
    premier, second = creer_jeu(ordre=1), creer_jeu(ordre=2)
    team = creer_team(jeux=[second, premier])

    assert [ligne.jeu for ligne in team.jeux.all()] == [second, premier]
    assert str(team) == team.nom
    assert str(team.jeux.all()[0]) == f"{team.nom} : {second.nom}"
    with pytest.raises(IntegrityError, match="teams_jeu_une_fois"), transaction.atomic():
        JeuDeLaTeam.objects.create(team=team, jeu=premier, ordre=2)


@pytest.mark.parametrize(
    ("champs", "contrainte"),
    [
        ({"role": "arbitre"}, "teams_role_connu"),
        ({"role": "joueur"}, "teams_joueur_avec_jeu"),
        ({"capitaine": True}, "teams_capitaine_joueur"),
        ({"entree": date(2025, 1, 2)}, "teams_entree_au_mois"),
        ({"sortie": date(2025, 2, 2)}, "teams_sortie_au_mois"),
        ({"entree": mois(3), "sortie": mois(2)}, "teams_sortie_apres_entree"),
    ],
)
def test_la_base_refuse_un_passage(champs: dict[str, Any], contrainte: str) -> None:
    with pytest.raises(IntegrityError, match=contrainte), transaction.atomic():
        creer_passage(**champs)


def test_libelles_des_roles() -> None:
    assert [(role.value, role.label) for role in Passage.Role] == [
        ("joueur", "Joueur"),
        ("manager", "Manager"),
        ("entraineur", "Entraîneur"),
    ]
    passage = creer_passage(joueur=creer_joueur(pseudo="Sika"), team=creer_team(nom="Titans"))
    assert str(passage) == "Sika, Titans (Manager)"


def test_un_seul_capitaine_actuel_par_team_et_par_jeu() -> None:
    team, autre = creer_team(), creer_team()
    jeu = creer_jeu()
    champs: dict[str, Any] = {"role": "joueur", "jeu": jeu, "capitaine": True}
    creer_passage(team, **champs)

    with pytest.raises(IntegrityError, match="teams_un_capitaine"), transaction.atomic():
        creer_passage(team, **champs)

    creer_passage(team, **champs, sortie=mois(2))
    autre_jeu: dict[str, Any] = champs | {"jeu": creer_jeu()}
    creer_passage(team, **autre_jeu)
    creer_passage(autre, **champs)


# (entrée, sortie) en mois de 2025 ; None : toujours là
Periode = tuple[int, int | None]


def deux_passages(premier: Periode, second: Periode, au_role: str, **autre: Any) -> None:
    team, joueur, jeu = creer_team(), creer_joueur(), creer_jeu()
    commun: dict[str, Any] = {"team": team, "joueur": joueur, "role": au_role}
    if au_role == "joueur":
        commun["jeu"] = jeu
    for periode, champs in ((premier, {}), (second, autre)):
        entree, sortie = periode
        valeurs: dict[str, Any] = commun | {"entree": mois(entree), "sortie": sortie and mois(sortie)} | champs
        creer_passage(**valeurs)


@pytest.mark.parametrize(
    ("premier", "second", "role"),
    [
        ((1, None), (3, None), "joueur"),
        ((1, 6), (5, None), "joueur"),
        ((1, None), (3, 3), "joueur"),
        ((3, 3), (3, 3), "joueur"),
        ((1, None), (2, 4), "manager"),
    ],
)
def test_deux_passages_ne_se_chevauchent_pas(premier: Periode, second: Periode, role: str) -> None:
    with pytest.raises(IntegrityError, match="teams_passages_sans_chevauchement"), transaction.atomic():
        deux_passages(premier, second, role)


@pytest.mark.parametrize(
    ("premier", "second"),
    [((1, 3), (3, None)), ((3, 3), (3, None)), ((1, 3), (3, 3)), ((1, 2), (4, None))],
)
def test_deux_passages_qui_se_suivent(premier: Periode, second: Periode) -> None:
    deux_passages(premier, second, "joueur")


@pytest.mark.parametrize(
    "autre",
    [
        lambda: {"jeu": creer_jeu()},
        lambda: {"role": "entraineur"},
        lambda: {"team": creer_team()},
        lambda: {"joueur": creer_joueur()},
    ],
    ids=["jeu", "role", "team", "joueur"],
)
def test_le_chevauchement_se_juge_par_joueur_team_role_et_jeu(autre: Any) -> None:
    deux_passages((1, None), (3, None), "joueur", **autre())


def test_un_passage_protege_sa_team_et_son_joueur() -> None:
    passage = creer_passage()

    with pytest.raises(ProtectedError):
        passage.team.delete()
    with pytest.raises(ProtectedError):
        passage.joueur.delete()


def test_une_team_sans_passage_se_supprime() -> None:
    creer_team(jeux=[creer_jeu()]).delete()

    assert not Team.objects.exists()


def test_une_association_et_un_jeu_employes_ne_se_suppriment_pas() -> None:
    association = Association.objects.create(slug="cec", sigle="CEC", nom="Cotonou Esports Club", ville="Cotonou")
    jeu = creer_jeu()
    creer_team(jeux=[jeu], association=association)

    with pytest.raises(ProtectedError):
        association.delete()
    with pytest.raises(ProtectedError):
        jeu.delete()
    autre = creer_jeu()
    creer_passage(jeu=autre, role="joueur")
    with pytest.raises(ProtectedError):
        autre.delete()
