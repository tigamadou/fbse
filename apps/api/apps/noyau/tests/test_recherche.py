import pytest
from django.contrib.auth import get_user_model

pytestmark = pytest.mark.django_db


def adresses(terme: str) -> list[str]:
    trouves = get_user_model().objects.filter(email__unaccent__icontains=terme)
    return [utilisateur.email for utilisateur in trouves]


def creer(email: str) -> None:
    get_user_model().objects.create_user(email=email, password="mot-de-passe-factice")


def test_un_terme_sans_accent_trouve_un_texte_accentue() -> None:
    creer("sélection@fbse.test")

    assert adresses("SELECTION") == ["sélection@fbse.test"]


def test_un_terme_accentue_trouve_un_texte_sans_accent() -> None:
    creer("selection@fbse.test")

    assert adresses("Sélect") == ["selection@fbse.test"]


def test_un_autre_terme_ne_trouve_rien() -> None:
    creer("selection@fbse.test")

    assert adresses("tournoi") == []
