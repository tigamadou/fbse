import pytest

from apps.joueurs.models import Joueur
from apps.joueurs.services import DonneesJoueur, JoueurRefuse, enregistrer_joueur

pytestmark = pytest.mark.django_db


def test_slug_unique_et_fige() -> None:
    premier = enregistrer_joueur(DonneesJoueur(pseudo="  Sèna ", mineur=False))
    second = enregistrer_joueur(DonneesJoueur(pseudo="Sèna", mineur=True))
    troisieme = enregistrer_joueur(DonneesJoueur(pseudo="Sena", mineur=False))

    assert (premier.pseudo, premier.slug, second.slug, troisieme.slug) == ("Sèna", "sena", "sena-2", "sena-3")

    renomme = enregistrer_joueur(DonneesJoueur(pseudo="Ayaba", mineur=True), premier)

    renomme.refresh_from_db()
    assert (renomme.pseudo, renomme.slug, renomme.mineur) == ("Ayaba", "sena", True)


def test_pseudo_sans_lettre_latine() -> None:
    assert enregistrer_joueur(DonneesJoueur(pseudo="★★", mineur=False)).slug == "joueur"


@pytest.mark.parametrize("pseudo", ["", "   ", "x" * 41, "<b>Sika</b>", "Si\x00ka"])
def test_refuse(pseudo: str) -> None:
    with pytest.raises(JoueurRefuse, match="pseudo"):
        enregistrer_joueur(DonneesJoueur(pseudo=pseudo, mineur=False))

    assert not Joueur.objects.exists()
