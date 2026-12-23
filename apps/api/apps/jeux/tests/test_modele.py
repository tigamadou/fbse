import pytest
from django.db import IntegrityError

from apps.jeux.models import Jeu
from apps.jeux.tests.fabriques import creer_jeu

pytestmark = pytest.mark.django_db


def test_les_jeux_se_lisent_dans_l_ordre_choisi() -> None:
    second = creer_jeu(ordre=2)
    premier = creer_jeu(ordre=1)

    assert list(Jeu.objects.all()) == [premier, second]


@pytest.mark.parametrize("champ", ["code", "slug"])
def test_la_base_refuse_un_code_ou_un_slug_deja_pris(champ: str) -> None:
    creer_jeu(**{champ: "pris"})

    with pytest.raises(IntegrityError, match=champ):
        creer_jeu(**{champ: "pris"})


@pytest.mark.parametrize("champ", ["nom", "code", "slug"])
def test_la_base_refuse_un_nom_un_code_ou_un_slug_vide(champ: str) -> None:
    with pytest.raises(IntegrityError, match=f"jeux_{champ}_rempli"):
        creer_jeu(**{champ: ""})


def test_un_jeu_s_affiche_par_son_nom() -> None:
    assert str(creer_jeu(nom="Tekken 8")) == "Tekken 8"
