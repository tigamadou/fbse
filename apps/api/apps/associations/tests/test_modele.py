from typing import Any

import pytest
from django.db import IntegrityError

from apps.associations.models import Association
from apps.associations.tests.fabriques import creer_association

pytestmark = pytest.mark.django_db


def test_les_associations_se_lisent_par_ordre_alphabetique() -> None:
    seconde = creer_association(nom="Ouidah E-Sport")
    premiere = creer_association(nom="Cotonou Esports Club")

    assert list(Association.objects.all()) == [premiere, seconde]


def test_la_base_refuse_un_slug_deja_pris() -> None:
    creer_association(slug="pris")

    with pytest.raises(IntegrityError, match="slug"):
        creer_association(slug="pris")


@pytest.mark.parametrize("champ", ["nom", "sigle", "slug"])
def test_la_base_refuse_un_nom_un_sigle_ou_un_slug_vide(champ: str) -> None:
    vide: dict[str, Any] = {champ: ""}

    with pytest.raises(IntegrityError, match=f"associations_{champ}_rempli"):
        creer_association(**vide)


def test_une_association_s_affiche_par_son_nom() -> None:
    assert str(creer_association(nom="Ouidah E-Sport")) == "Ouidah E-Sport"


def test_une_association_est_publiee_par_defaut() -> None:
    assert creer_association().publiee is True


@pytest.mark.parametrize("departement", ["", "paris"])
def test_la_base_refuse_un_departement_inconnu(departement: str) -> None:
    with pytest.raises(IntegrityError, match="associations_departement_connu"):
        creer_association(departement=departement)


def test_la_base_refuse_un_site_qui_n_est_pas_web() -> None:
    with pytest.raises(IntegrityError, match="associations_site_web"):
        creer_association(site="ftp://x.example")
