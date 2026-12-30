from datetime import timedelta

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext
from pytest_django import DjangoAssertNumQueries

from apps.accueil.tests.fabriques import article, chiffre
from apps.associations.tests.fabriques import creer_association
from apps.chiffres.models import ChiffreCle
from apps.communautes.tests.fabriques import creer_communaute, creer_lien_de_jonction
from apps.images.demo import photo_demo
from apps.images.models import Image
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.models import JeuDuJoueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.lieux.tests.fabriques import creer_lieu
from apps.partenaires.tests.fabriques import creer_partenaire
from apps.teams.tests.fabriques import creer_team
from apps.tournois.models import Tournoi
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db

PLAFOND = 20


def photos() -> list[Image]:
    return [photo_demo(numero) for numero in range(1, 6)]


def remplir_un_de_chaque(images: list[Image]) -> None:
    article("Vedette", vedette=True, il_y_a=timedelta(hours=1), image=images[0])
    article("Actualité", il_y_a=timedelta(hours=2), image=images[1])
    jeu = creer_jeu(image=images[0])
    joueur = creer_joueur()
    JeuDuJoueur.objects.create(joueur=joueur, jeu=jeu, ordre=0)
    creer_team([jeu])
    creer_tournoi(jeux=[jeu], image=images[0], lieu_accueil=creer_lieu())
    creer_communaute(jeu=jeu, image=images[0])
    creer_association(image=images[0])
    creer_partenaire(image=images[0])


def completer(images: list[Image]) -> None:
    """Porte chaque section à sa limite, avec des images différentes pour ne pas masquer une requête par élément."""
    for rang in range(2, 6):
        article(f"Vedette {rang}", vedette=True, il_y_a=timedelta(days=rang), image=images[rang - 1])
    for rang in range(2, 7):
        article(f"Actualité {rang}", il_y_a=timedelta(days=10 + rang), image=images[rang % 5])
    jeux = [creer_jeu(image=images[rang % 5]) for rang in range(1, 6)]
    # « joueurs », « teams », « tournois » et « lieux » sont calculés
    chiffre(ChiffreCle.Cle.MATCHS, 1)
    creer_lieu()
    for rang in range(5):
        creer_joueur()
        creer_team([jeux[rang]])
    for rang in range(5):
        # Un tournoi en cours : sans lui, la tuile « tournois » serait masquée
        statut = Tournoi.Statut.EN_COURS if rang == 0 else Tournoi.Statut.A_VENIR
        jeux_du_tournoi = [jeux[rang], jeux[(rang + 1) % 5]]
        creer_tournoi(jeux=jeux_du_tournoi, image=images[rang], lieu_accueil=creer_lieu(), statut=statut)
        creer_association(image=images[rang])
        creer_partenaire(image=images[rang])
    for rang in range(3):
        communaute = creer_communaute(jeux=[jeux[rang], jeux[rang + 1]], image=images[rang + 1])
        creer_lien_de_jonction(communaute, service="wa")
        creer_lien_de_jonction(communaute, service="dc")


def nombre_de_requetes(client: Client) -> int:
    with CaptureQueriesContext(connection) as requetes:
        assert client.get("/api/v1/accueil?langue=en").status_code == 200
    return len(requetes)


def test_le_nombre_de_requetes_ne_depend_pas_du_volume(client: Client) -> None:
    images = photos()
    remplir_un_de_chaque(images)
    avec_un = nombre_de_requetes(client)

    completer(images)

    assert nombre_de_requetes(client) == avec_un


def test_l_accueil_plein_reste_sous_le_plafond(
    client: Client, django_assert_max_num_queries: DjangoAssertNumQueries
) -> None:
    images = photos()
    remplir_un_de_chaque(images)
    completer(images)

    with django_assert_max_num_queries(PLAFOND):
        accueil = client.get("/api/v1/accueil?langue=en").json()

    assert {section: len(elements) for section, elements in accueil.items()} == {
        "carrousel": 5,
        "actualites": 6,
        "chiffres": 5,
        "tournois": 6,
        "jeux": 6,
        "communautes": 4,
        "associations": 6,
        "partenaires": 6,
    }
