"""Les nombres d'inscrits et de tournois joués."""

from typing import Any

import pytest
from django.db.models import Count

from apps.inscriptions.nombres import (
    COMPTEES,
    inscrits,
    inscrits_par_epreuve,
    joues_par_joueur,
    joues_par_team,
    nombre_joues_joueur,
    nombre_joues_team,
)
from apps.inscriptions.tests.donnees import rendre_montrable
from apps.inscriptions.tests.fabriques import aligner, creer_epreuve, creer_inscription
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.models import Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.teams.models import Team
from apps.teams.tests.fabriques import creer_team
from apps.tournois.models import Tournoi, TournoiJeu
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db


def deux_jeux(**champs: Any) -> tuple[Tournoi, TournoiJeu, TournoiJeu]:
    tournoi = creer_tournoi(jeux=[creer_jeu(), creer_jeu()], **champs)
    premiere, seconde = tournoi.liaisons.all()
    return tournoi, premiere, seconde


def test_les_presentes_comptent_et_non_les_retirees() -> None:
    assert COMPTEES == ("inscrite", "presente")


def test_les_inscrits_additionnent_les_jeux() -> None:
    tournoi, premiere, seconde = deux_jeux()
    vide, *_ = deux_jeux()
    for epreuve, etat in ((premiere, "inscrite"), (premiere, "presente"), (premiere, "retiree"), (seconde, "inscrite")):
        creer_inscription(epreuve, etat=etat)

    lignes = Tournoi.objects.annotate(nombre=inscrits(), jeux_lies=Count("liaisons", distinct=True))

    assert {ligne.pk: (ligne.nombre, ligne.jeux_lies) for ligne in lignes} == {tournoi.pk: (3, 2), vide.pk: (0, 2)}


def test_les_inscrits_de_chaque_epreuve_zero_compris(django_assert_num_queries: Any) -> None:
    tournoi, premiere, seconde = deux_jeux()
    creer_inscription(premiere)
    creer_inscription(premiere, etat="retiree")
    creer_inscription()

    with django_assert_num_queries(1):
        assert inscrits_par_epreuve(tournoi) == {premiere.pk: 1, seconde.pk: 0}


def participer(participant: str, **champs: Any) -> tuple[Joueur | Team, Any]:
    """Le participant et de quoi l'inscrire à un nouveau tournoi, seul, aligné ou avec sa team."""
    champs.setdefault("statut", "termine")
    etat = champs.pop("etat", "inscrite")
    joueur, team = creer_joueur(), creer_team()

    def inscrire_a_un_tournoi() -> Tournoi:
        epreuve = creer_epreuve("joueurs" if participant == "seul" else "teams", **champs)
        if participant == "seul":
            creer_inscription(epreuve, joueur=joueur, etat=etat)
        else:
            inscription = creer_inscription(epreuve, team=team, etat=etat)
            rendre_montrable(team, epreuve)
            aligner(inscription, joueur, titulaire=participant != "remplacant")
        return epreuve.tournoi

    return team if participant == "team" else joueur, inscrire_a_un_tournoi


def joues(participant: Joueur | Team) -> list[Tournoi]:
    if isinstance(participant, Team):
        return list(joues_par_team(participant))
    return list(joues_par_joueur(participant))


PARTICIPANTS = ["seul", "team"]


@pytest.mark.parametrize("statut", ["en-cours", "termine"])
@pytest.mark.parametrize("participant", PARTICIPANTS)
def test_un_tournoi_en_cours_ou_termine_est_joue(participant: str, statut: str) -> None:
    lui, inscrire = participer(participant, statut=statut)

    tournoi = inscrire()

    assert joues(lui) == [tournoi]


@pytest.mark.parametrize(
    "champs",
    [
        {"statut": "brouillon"},
        {"statut": "a-venir"},
        {"statut": "inscriptions-ouvertes"},
        {"statut": "annule"},
        {"categorie": "jeunes"},
        {"etat": "retiree"},
    ],
    ids=["brouillon", "a-venir", "inscriptions-ouvertes", "annule", "jeunes", "retiree"],
)
@pytest.mark.parametrize("participant", PARTICIPANTS)
def test_le_reste_n_est_pas_joue(participant: str, champs: dict[str, str]) -> None:
    lui, inscrire = participer(participant, **champs)
    inscrire()

    assert joues(lui) == []


@pytest.mark.parametrize("participant", ["titulaire", "remplacant"])
def test_un_aligne_n_a_joue_aucun_tournoi_de_sa_team(participant: str) -> None:
    lui, inscrire = participer(participant)
    inscrire()

    assert joues(lui) == []
    assert Joueur.objects.annotate(nombre=nombre_joues_joueur()).get(pk=lui.pk).nombre == 0


def test_deux_jeux_d_un_tournoi_comptent_une_fois(django_assert_num_queries: Any) -> None:
    tournoi, premiere, seconde = deux_jeux(statut="termine")
    TournoiJeu.objects.filter(pk=seconde.pk).update(participants="teams", titulaires=2)
    joueur = creer_joueur()
    creer_inscription(premiere, joueur=joueur)
    aligner(creer_inscription(TournoiJeu.objects.get(pk=seconde.pk)), joueur)

    with django_assert_num_queries(1):
        assert joues(joueur) == [tournoi]
    assert Joueur.objects.annotate(nombre=nombre_joues_joueur()).get(pk=joueur.pk).nombre == 1


@pytest.mark.parametrize("participant", ["seul", "team"])
def test_les_nombres_annotes_valent_les_listes_et_trient(participant: str, django_assert_num_queries: Any) -> None:
    attendus: dict[int, int] = {}
    for nombre in (2, 0, 3):
        lui, inscrire = participer(participant)
        for _ in range(nombre):
            inscrire()
        attendus[lui.pk] = len(joues(lui))
    _, ailleurs = participer(participant, statut="annule")
    ailleurs()

    if participant == "team":
        lignes: Any = Team.objects.annotate(nombre=nombre_joues_team())
    else:
        lignes = Joueur.objects.annotate(nombre=nombre_joues_joueur())

    with django_assert_num_queries(1):
        tries = [(ligne.pk, ligne.nombre) for ligne in lignes.order_by("-nombre", "pk")]
    assert [nombre for _, nombre in tries] == [3, 2, 0, 0]
    assert {pk: nombre for pk, nombre in tries if pk in attendus} == attendus
