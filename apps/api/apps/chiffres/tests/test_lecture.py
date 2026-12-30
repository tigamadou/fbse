import pytest

from apps.chiffres.lecture import valeurs
from apps.chiffres.models import ChiffreCle
from apps.chiffres.tests.fabriques import creer_chiffre
from apps.jeux.tests.fabriques import creer_jeu
from apps.tournois.models import Tournoi
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db

TOURNOIS = ChiffreCle.Cle.TOURNOIS


def test_une_valeur_saisie_est_ignoree() -> None:
    creer_chiffre(cle=TOURNOIS, valeur=142)

    assert valeurs()["tournois"] == 0


def test_seuls_les_tournois_en_cours_et_termines_sont_comptes() -> None:
    for statut in Tournoi.Statut.values:
        creer_tournoi(statut=statut)

    assert valeurs()["tournois"] == 2


def test_un_tournoi_jeunes_est_compte() -> None:
    creer_tournoi(statut=Tournoi.Statut.TERMINE, categorie=Tournoi.Categorie.JEUNES)

    assert valeurs()["tournois"] == 1


def test_un_tournoi_a_plusieurs_jeux_compte_une_fois() -> None:
    creer_tournoi(jeux=[creer_jeu(), creer_jeu(), creer_jeu()], statut=Tournoi.Statut.EN_COURS)

    assert valeurs()["tournois"] == 1
