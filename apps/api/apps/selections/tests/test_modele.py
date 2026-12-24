from collections.abc import Callable

import pytest
from django.db import IntegrityError, transaction

from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.tests.fabriques import creer_joueur
from apps.selections.models import Selection
from apps.selections.tests.fabriques import creer_echeance, creer_ligne, creer_resultat, creer_selection

pytestmark = pytest.mark.django_db


def deux_selections() -> None:
    jeu = creer_jeu()
    creer_selection(jeu=jeu)
    creer_selection(jeu=jeu)


def joueur_deux_fois() -> None:
    selection, joueur = creer_selection(), creer_joueur()
    creer_ligne(selection, joueur)
    creer_ligne(selection, joueur)


def deux_capitaines() -> None:
    selection = creer_selection()
    creer_ligne(selection, capitaine=True)
    creer_ligne(selection, capitaine=True)


def rang_nul() -> None:
    creer_resultat(creer_selection(), rang=0)


@pytest.mark.parametrize(
    ("action", "contrainte"),
    [
        (deux_selections, "selections_jeu_categorie"),
        (joueur_deux_fois, "selections_joueur_une_fois"),
        (deux_capitaines, "selections_un_capitaine"),
        (rang_nul, "selections_rang_positif"),
    ],
)
def test_la_base_refuse(action: Callable[[], None], contrainte: str) -> None:
    with pytest.raises(IntegrityError, match=contrainte), transaction.atomic():
        action()


def test_l_effectif_suit_l_ordre_saisi_pas_le_rang() -> None:
    selection = creer_selection()
    second = creer_ligne(selection, rang=1, ordre=2)
    premier = creer_ligne(selection, rang=9, ordre=1)

    assert list(selection.effectif.all()) == [premier, second]


def test_noms_lisibles() -> None:
    jeu = creer_jeu(nom="Tekken 8")
    selection = creer_selection(jeu=jeu, categorie=Selection.Categorie.FEMININ)
    echeance = creer_echeance([selection], nom_fr="Stage")
    resultat = creer_resultat(selection, competition_fr="Mondial", rang=3)
    ligne = creer_ligne(selection, creer_joueur(pseudo="Sika"))
    membre = selection.staff.create(nom="Prénom Nom", role_fr="Coach")

    assert str(selection) == "Tekken 8 — Féminin"
    assert [str(objet) for objet in (ligne, membre, echeance, resultat)] == [
        "Sika",
        "Prénom Nom",
        "Stage",
        "Mondial (3)",
    ]
