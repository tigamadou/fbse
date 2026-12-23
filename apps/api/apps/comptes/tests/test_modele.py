import pytest
from django.contrib.auth import authenticate
from django.db import IntegrityError

from apps.comptes.models import Utilisateur


@pytest.mark.django_db
def test_email_unique_sans_tenir_compte_de_la_casse() -> None:
    Utilisateur.objects.create_user(email="A@fbse.test", password="Tekken#2026")

    with pytest.raises(IntegrityError):
        Utilisateur.objects.create_user(email="a@fbse.test", password="Tekken#2026")


@pytest.mark.django_db
def test_creation_sans_email_refusee() -> None:
    with pytest.raises(ValueError, match="email"):
        Utilisateur.objects.create_user(email="", password="Tekken#2026")


@pytest.mark.django_db
def test_connexion_par_email_sans_tenir_compte_de_la_casse() -> None:
    utilisateur = Utilisateur.objects.create_user(email="Ayaba@fbse.test", password="Tekken#2026")

    assert authenticate(username="ayaba@fbse.test", password="Tekken#2026") == utilisateur
    assert authenticate(username="ayaba@fbse.test", password="faux") is None


@pytest.mark.django_db
def test_super_utilisateur() -> None:
    assert Utilisateur.objects.create_superuser(email="s@fbse.test", password="Tekken#2026").is_superuser


def test_affichage() -> None:
    assert str(Utilisateur(email="a@fbse.test")) == "a@fbse.test"
