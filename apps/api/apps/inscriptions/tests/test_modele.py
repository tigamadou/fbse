"""Chaque contrainte de la base, essayée directement."""

from typing import Any

import pytest
from django.db import IntegrityError, transaction
from django.db.models import ProtectedError

from apps.inscriptions.models import Aligne, Inscription
from apps.inscriptions.tests.fabriques import aligner, creer_epreuve, creer_inscription
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.tests.fabriques import creer_joueur
from apps.teams.tests.fabriques import creer_team
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db


def refusee(contrainte: str, **champs: Any) -> None:
    """Insertion sans la fabrique, qui choisirait le participant."""
    with pytest.raises(IntegrityError, match=contrainte), transaction.atomic():
        Inscription.objects.create(**({"origine": "federation"} | champs))


@pytest.mark.parametrize("participants", ["joueurs", "teams"])
def test_une_inscription_a_exactement_un_participant(participants: str) -> None:
    epreuve = creer_epreuve(participants)

    refusee("inscriptions_joueur_ou_team", epreuve=epreuve)
    refusee("inscriptions_joueur_ou_team", epreuve=epreuve, joueur=creer_joueur(), team=creer_team())


@pytest.mark.parametrize(
    ("contrainte", "champs"),
    [
        ("inscriptions_etat_connu", {"etat": "attente"}),
        ("inscriptions_origine_connue", {"origine": "courrier"}),
        ("inscriptions_origine_connue", {"origine": ""}),
        ("inscriptions_tete_positive", {"tete_de_serie": 0}),
    ],
)
def test_une_valeur_hors_regle_est_refusee(contrainte: str, champs: dict[str, Any]) -> None:
    refusee(contrainte, epreuve=creer_epreuve(), joueur=creer_joueur(), **champs)


def test_une_inscription_nait_inscrite_et_datee() -> None:
    inscription = creer_inscription()

    lue = Inscription.objects.get()
    assert (lue.etat, lue.origine, lue.tete_de_serie) == ("inscrite", "federation", None)
    assert lue.inscrite_le == inscription.inscrite_le


@pytest.mark.parametrize("etat", ["inscrite", "retiree"])
def test_un_joueur_n_a_qu_une_ligne_par_epreuve(etat: str) -> None:
    premiere = creer_inscription(etat=etat)

    refusee("inscriptions_joueur_une_fois", epreuve=premiere.epreuve, joueur=premiere.joueur)


def test_une_team_n_a_qu_une_ligne_par_epreuve() -> None:
    premiere = creer_inscription(creer_epreuve("teams"), etat="retiree")

    refusee("inscriptions_team_une_fois", epreuve=premiere.epreuve, team=premiere.team)


def test_un_joueur_s_inscrit_a_deux_jeux_d_un_tournoi() -> None:
    premiere, seconde = creer_tournoi(jeux=[creer_jeu(), creer_jeu()]).liaisons.all()
    joueur = creer_joueur()

    creer_inscription(premiere, joueur=joueur)
    creer_inscription(seconde, joueur=joueur)

    assert joueur.inscriptions.count() == 2


def test_une_tete_de_serie_est_unique_dans_son_epreuve() -> None:
    premiere = creer_inscription(tete_de_serie=1)

    refusee("inscriptions_tete_unique", epreuve=premiere.epreuve, joueur=creer_joueur(), tete_de_serie=1)

    creer_inscription(tete_de_serie=1)
    creer_inscription(premiere.epreuve)
    creer_inscription(premiere.epreuve)
    assert Inscription.objects.count() == 4


@pytest.mark.parametrize(
    ("contrainte", "meme_joueur", "ordre"),
    [("inscriptions_aligne_une_fois", True, 1), ("inscriptions_aligne_ordre_unique", False, 0)],
)
def test_un_aligne_et_son_rang_sont_uniques(contrainte: str, meme_joueur: bool, ordre: int) -> None:
    inscription = creer_inscription(creer_epreuve("teams"))
    premier = aligner(inscription, creer_joueur())[0]
    joueur = premier.joueur if meme_joueur else creer_joueur()

    with pytest.raises(IntegrityError, match=contrainte), transaction.atomic():
        Aligne.objects.create(inscription=inscription, joueur=joueur, titulaire=True, ordre=ordre)


def test_les_alignes_se_lisent_dans_leur_ordre() -> None:
    inscription = creer_inscription(creer_epreuve("teams"))
    joueurs = [creer_joueur(), creer_joueur()]
    for ordre, joueur in ((1, joueurs[1]), (0, joueurs[0])):
        Aligne.objects.create(inscription=inscription, joueur=joueur, titulaire=True, ordre=ordre)

    assert [aligne.joueur for aligne in inscription.alignes.all()] == joueurs


def test_un_participant_et_une_epreuve_inscrits_ne_se_suppriment_pas() -> None:
    solo = creer_inscription()
    equipe = creer_inscription(creer_epreuve("teams"))
    aligne = aligner(equipe, creer_joueur())[0]

    for objet in (solo.joueur, solo.epreuve, solo.epreuve.tournoi, equipe.team, aligne.joueur):
        assert objet is not None
        with pytest.raises(ProtectedError), transaction.atomic():
            objet.delete()


def test_supprimer_une_inscription_emporte_ses_alignes() -> None:
    inscription = creer_inscription(creer_epreuve("teams"))
    aligner(inscription, creer_joueur(), creer_joueur())

    inscription.delete()

    assert not Aligne.objects.exists()


def test_une_inscription_et_un_aligne_se_nomment() -> None:
    solo = creer_inscription()
    equipe = creer_inscription(creer_epreuve("teams"))
    aligne = aligner(equipe, creer_joueur())[0]

    assert solo.joueur is not None and str(solo.joueur.pseudo) in str(solo)
    assert equipe.team is not None and equipe.team.nom in str(equipe)
    assert aligne.joueur.pseudo in str(aligne)
