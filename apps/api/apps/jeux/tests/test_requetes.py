"""Le nombre de requêtes des pages des jeux ne dépend pas du volume (spec 3a, § 9)."""

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.communautes.tests.fabriques import creer_communaute
from apps.jeux.models import Jeu
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.models import JeuDuJoueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.liens.services import creer_lien
from apps.lieux.tests.fabriques import creer_lieu
from apps.selections.tests.fabriques import creer_image
from apps.teams.tests.fabriques import creer_passage, creer_team
from apps.textes.tests.fabriques import creer_document
from apps.tournois.models import Tournoi
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db


def jeu_illustre(slug: str) -> Jeu:
    reglement = creer_document(famille="reglement-sportif", publie=True)
    jeu = creer_jeu(slug=slug, logo=creer_image(), banniere=creer_image(), image=creer_image(), reglement=reglement)
    creer_lien("g", str(jeu.pk))
    return jeu


def remplir(jeu: Jeu, nombre: int) -> None:
    for _ in range(nombre):
        creer_communaute(jeu=jeu)
        joueur = creer_joueur()
        JeuDuJoueur.objects.create(joueur=joueur, jeu=jeu, ordre=0)
        creer_passage(creer_team([jeu], logo=creer_image()), joueur)
        for statut in (Tournoi.Statut.EN_COURS, Tournoi.Statut.A_VENIR, Tournoi.Statut.TERMINE):
            creer_tournoi([jeu, creer_jeu()], statut=statut, lieu_accueil=creer_lieu())


def requetes(client: Client, adresse: str) -> int:
    with CaptureQueriesContext(connection) as capture:
        assert client.get(f"/api/v1/{adresse}").status_code == 200
    return len(capture)


@pytest.mark.parametrize("adresse", ["jeux", "jeux/premier"])
def test_le_nombre_de_requetes_ne_depend_pas_du_volume(client: Client, adresse: str) -> None:
    premier = jeu_illustre("premier")
    remplir(premier, 1)
    reference = requetes(client, adresse)

    jeu_illustre("second")
    remplir(premier, 5)

    assert requetes(client, adresse) == reference
