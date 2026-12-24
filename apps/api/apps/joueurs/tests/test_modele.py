import pytest

from apps.joueurs.models import Joueur

pytestmark = pytest.mark.django_db


def test_un_joueur_cree_sans_precision_est_marque_mineur() -> None:
    joueur = Joueur.objects.create(pseudo="Sika", slug="sika")

    assert joueur.mineur is True
    assert str(joueur) == "Sika"


def test_le_modele_n_a_ni_nom_civil_ni_date_de_naissance() -> None:
    champs = {champ.name for champ in Joueur._meta.concrete_fields}

    assert champs == {"id", "pseudo", "slug", "image", "mineur"}
