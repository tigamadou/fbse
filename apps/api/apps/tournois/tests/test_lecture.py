import pytest

from apps.jeux.models import Jeu
from apps.jeux.tests.fabriques import creer_jeu
from apps.tournois.lecture import nombre_organises
from apps.tournois.models import Tournoi
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db


def test_seuls_les_tournois_en_cours_ou_termines_sont_organises() -> None:
    joue, vide = creer_jeu(ordre=1), creer_jeu(ordre=2)
    for statut in Tournoi.Statut:
        creer_tournoi([joue], statut=statut)

    jeux = Jeu.objects.annotate(nombre=nombre_organises()).order_by("ordre")

    assert [(jeu.pk, jeu.__dict__["nombre"]) for jeu in jeux] == [(joue.pk, 2), (vide.pk, 0)]
