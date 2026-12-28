"""Ce que la base garantit quand deux écritures se croisent : la seconde attend l'épreuve, puis recompte."""

import threading
from concurrent.futures import ThreadPoolExecutor

import pytest
from django.db import IntegrityError, connection

from apps.inscriptions.models import Inscription
from apps.inscriptions.tests.concurrence import devancer
from apps.inscriptions.tests.fabriques import aligner, creer_epreuve, creer_inscription
from apps.joueurs.tests.fabriques import creer_joueur
from apps.tournois.models import TournoiJeu

pytestmark = pytest.mark.django_db(transaction=True)


def baisser(epreuve: TournoiJeu, places: int) -> None:
    TournoiJeu.objects.filter(pk=epreuve.pk).update(places=places)


def refusee(erreur: Exception | None, contrainte: str) -> None:
    assert isinstance(erreur, IntegrityError), erreur
    assert contrainte in str(erreur)


@pytest.mark.parametrize("annuler", [False, True], ids=["validee", "abandonnee"])
def test_la_derniere_place_attend_celui_qui_la_prend(annuler: bool) -> None:
    epreuve = creer_epreuve(places=2)
    creer_inscription(epreuve)

    erreur = devancer(lambda: creer_inscription(epreuve), lambda: creer_inscription(epreuve), annuler=annuler)

    if annuler:
        assert erreur is None
    else:
        refusee(erreur, "inscriptions_places")
    assert epreuve.inscriptions.count() == 2


def test_les_places_ne_se_baissent_pas_sous_une_inscription_en_cours() -> None:
    epreuve = creer_epreuve(places=3)
    creer_inscription(epreuve)
    creer_inscription(epreuve)

    erreur = devancer(lambda: creer_inscription(epreuve), lambda: baisser(epreuve, 2))

    refusee(erreur, "inscriptions_places")
    assert TournoiJeu.objects.get(pk=epreuve.pk).places == 3


def test_une_inscription_attend_la_baisse_des_places() -> None:
    epreuve = creer_epreuve(places=3)
    creer_inscription(epreuve)
    creer_inscription(epreuve)

    erreur = devancer(lambda: baisser(epreuve, 2), lambda: creer_inscription(epreuve))

    refusee(erreur, "inscriptions_places")
    assert epreuve.inscriptions.count() == 2


def test_un_joueur_ne_s_aligne_pas_dans_deux_teams_au_meme_instant() -> None:
    epreuve = creer_epreuve("teams")
    premiere, seconde = creer_inscription(epreuve), creer_inscription(epreuve)
    joueur = creer_joueur()

    erreur = devancer(lambda: aligner(premiere, joueur), lambda: aligner(seconde, joueur))

    refusee(erreur, "inscriptions_joueur_deja_aligne")
    assert joueur.alignements.count() == 1


def test_huit_demandes_pour_trois_places() -> None:
    epreuve = creer_epreuve(places=3)
    joueurs = [creer_joueur() for _ in range(8)]
    depart = threading.Barrier(8, timeout=10)

    def demander(numero: int) -> str:
        try:
            depart.wait()
            creer_inscription(epreuve, joueur=joueurs[numero])
            return "inscrit"
        except IntegrityError as erreur:
            assert "inscriptions_places" in str(erreur)
            return "complet"
        finally:
            connection.close()

    with ThreadPoolExecutor(max_workers=8) as fils:
        resultats = list(fils.map(demander, range(8)))

    assert sorted(resultats) == ["complet"] * 5 + ["inscrit"] * 3
    assert Inscription.objects.count() == 3
