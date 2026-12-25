"""Enregistrer un joueur dont la ligne a été supprimée est refusé : `save()` la recréerait."""

from collections.abc import Callable

import pytest

from apps.joueurs.models import Joueur
from apps.joueurs.services import DonneesJoueur, JoueurRefuse, enregistrer_joueur
from apps.joueurs.tests.fabriques import creer_joueur

pytestmark = pytest.mark.django_db


def supprimer_ailleurs(joueur: Joueur) -> None:
    """L'objet garde sa clé : il est périmé."""
    Joueur.objects.filter(pk=joueur.pk).delete()


def supprimer_l_objet(joueur: Joueur) -> None:
    """Django vide alors la clé de l'objet."""
    joueur.delete()


@pytest.mark.parametrize("supprimer", [supprimer_ailleurs, supprimer_l_objet])
def test_un_joueur_supprime_n_est_pas_recree(supprimer: Callable[[Joueur], None]) -> None:
    joueur = creer_joueur(pseudo="Sika")
    supprimer(joueur)

    with pytest.raises(JoueurRefuse, match="joueur : n'existe plus"):
        enregistrer_joueur(DonneesJoueur(pseudo="Ayaba", mineur=True, masque=False), joueur)

    assert not Joueur.objects.exists()
    assert joueur.pseudo == "Sika"
