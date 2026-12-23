import pytest
from django.db import IntegrityError

from apps.chiffres.models import ChiffreCle
from apps.chiffres.tests.fabriques import creer_chiffre

pytestmark = pytest.mark.django_db


def test_les_cles_sont_declarees_dans_l_ordre_d_affichage() -> None:
    assert ChiffreCle.Cle.values == ["joueurs", "teams", "tournois", "matchs", "lieux"]


def test_la_fabrique_donne_une_cle_libre_a_chaque_chiffre() -> None:
    assert [creer_chiffre().cle, creer_chiffre().cle] == ["joueurs", "teams"]


def test_la_base_refuse_une_cle_inconnue() -> None:
    with pytest.raises(IntegrityError, match="chiffres_cle_connue"):
        creer_chiffre(cle="arbitres")


def test_la_base_refuse_deux_valeurs_pour_une_cle() -> None:
    creer_chiffre(cle="joueurs")

    with pytest.raises(IntegrityError, match="cle"):
        creer_chiffre(cle="joueurs")


def test_la_base_refuse_une_valeur_negative() -> None:
    with pytest.raises(IntegrityError, match="valeur"):
        creer_chiffre(valeur=-1)


def test_un_chiffre_s_affiche_par_sa_cle() -> None:
    assert str(creer_chiffre(cle="lieux")) == "lieux"
