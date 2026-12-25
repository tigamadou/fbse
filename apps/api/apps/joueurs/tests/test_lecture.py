import pytest
from pytest_django import DjangoAssertNumQueries

from apps.joueurs.lecture import affichables
from apps.joueurs.models import Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.selections.tests.fabriques import creer_ligne, creer_selection

pytestmark = pytest.mark.django_db


def en_jeunes(joueur: Joueur, **champs: object) -> Joueur:
    creer_ligne(creer_selection(categorie="jeunes", **champs), joueur)
    return joueur


def test_seul_un_adulte_non_masque_est_affichable(django_assert_num_queries: DjangoAssertNumQueries) -> None:
    adulte = creer_joueur()
    creer_joueur(mineur=True)
    # Âge inconnu : le modèle le marque mineur
    Joueur.objects.create(pseudo="Sans âge", slug="sans-age")
    creer_joueur(masque=True)
    en_jeunes(creer_joueur())
    en_jeunes(creer_joueur(), etat="brouillon", publiee_le=None)
    en_jeunes(creer_joueur(), etat="retiree")
    en_jeunes(en_jeunes(creer_joueur()))
    creer_ligne(creer_selection(), adulte)

    with django_assert_num_queries(1):
        vus = list(affichables())

    assert vus == [adulte]


def test_la_regle_est_jugee_a_chaque_lecture() -> None:
    joueur = creer_joueur(slug="kpakpato", masque=True)
    lecture = affichables()
    assert not lecture.all()

    Joueur.objects.filter(pk=joueur.pk).update(masque=False)
    assert [vu.slug for vu in lecture.all()] == ["kpakpato"]

    Joueur.objects.filter(pk=joueur.pk).update(masque=True)
    assert not lecture.all()
