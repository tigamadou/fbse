from typing import Any

import pytest
from django.db import IntegrityError

from apps.communautes.models import Communaute
from apps.communautes.tests.fabriques import creer_communaute
from apps.jeux.tests.fabriques import creer_jeu

pytestmark = pytest.mark.django_db


def test_les_plus_nombreuses_viennent_d_abord() -> None:
    petite = creer_communaute(membres=3)
    grande = creer_communaute(membres=30)

    assert list(Communaute.objects.all()) == [grande, petite]


def test_la_base_refuse_une_plateforme_inconnue() -> None:
    with pytest.raises(IntegrityError, match="communautes_plateformes_connues"):
        creer_communaute(plateformes=["Signal"])


@pytest.mark.parametrize("plateformes", ["Discord", {}])
def test_la_base_refuse_des_plateformes_qui_ne_sont_pas_une_liste(plateformes: object) -> None:
    with pytest.raises(IntegrityError, match="communautes_plateformes_"):
        creer_communaute(plateformes=plateformes)


def test_une_communaute_peut_n_avoir_aucune_plateforme() -> None:
    assert creer_communaute(plateformes=[]).plateformes == []


def test_la_base_refuse_un_slug_deja_pris() -> None:
    creer_communaute(slug="pris")

    with pytest.raises(IntegrityError, match="slug"):
        creer_communaute(slug="pris")


@pytest.mark.parametrize("champ", ["nom", "sigle", "slug"])
def test_la_base_refuse_un_nom_un_sigle_ou_un_slug_vide(champ: str) -> None:
    vide: dict[str, Any] = {champ: ""}

    with pytest.raises(IntegrityError, match=f"communautes_{champ}_rempli"):
        creer_communaute(**vide)


def test_une_communaute_s_affiche_par_son_nom() -> None:
    assert str(creer_communaute(nom="Tekken Cotonou", jeu=creer_jeu())) == "Tekken Cotonou"
