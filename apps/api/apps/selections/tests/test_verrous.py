"""Chaque écriture d'une sélection, d'une échéance ou d'un résultat existants réserve la ligne : deux écritures
simultanées passent l'une après l'autre.

Une seconde connexion tient la ligne « FOR KEY SHARE » : un `UPDATE` ou l'ajout d'une ligne liée passeraient, seul un
`SELECT … FOR UPDATE` doit attendre. Le verrou n'est jamais rendu : l'attente bornée échoue à coup sûr.
"""

from collections.abc import Callable, Iterator
from contextlib import contextmanager
from datetime import date

import pytest
from django.db import OperationalError, connection, models

from apps.selections.models import Selection
from apps.selections.services import (
    DonneesEcheance,
    DonneesLigne,
    DonneesResultat,
    DonneesSelection,
    DonneesStaff,
    enregistrer_echeance,
    enregistrer_effectif,
    enregistrer_resultat,
    enregistrer_selection,
    enregistrer_staff,
    publier,
    retirer,
)
from apps.selections.tests.fabriques import creer_echeance, creer_ligne, creer_resultat, creer_selection

pytestmark = pytest.mark.django_db(transaction=True)


@contextmanager
def tenue(objet: models.Model) -> Iterator[None]:
    """Une autre connexion tient la ligne de l'objet."""
    autre = connection.copy()
    try:
        autre.set_autocommit(False)
        with autre.cursor() as curseur:
            curseur.execute(f"SELECT id FROM {objet._meta.db_table} WHERE id = %s FOR KEY SHARE", [objet.pk])
        with connection.cursor() as curseur:
            curseur.execute("SET lock_timeout = '500ms'")
        yield
    finally:
        autre.rollback()
        autre.close()
        with connection.cursor() as curseur:
            curseur.execute("RESET lock_timeout")


@pytest.fixture
def reservee() -> Iterator[Selection]:
    """Une sélection publiée dont une autre connexion tient la ligne."""
    selection = creer_selection()
    with tenue(selection):
        yield selection


def modifier(selection: Selection) -> None:
    donnees = DonneesSelection(jeu=selection.jeu, categorie=selection.categorie, saison="2028")
    enregistrer_selection(donnees, selection)


@pytest.mark.parametrize(
    "ecriture",
    [
        modifier,
        lambda selection: enregistrer_effectif(selection, []),
        lambda selection: enregistrer_staff(selection, [DonneesStaff(nom="Prénom Nom", role_fr="Coach")]),
        publier,
        retirer,
    ],
    ids=["selection", "effectif", "staff", "publier", "retirer"],
)
def test_l_ecriture_attend_le_verrou(reservee: Selection, ecriture: Callable[[Selection], object]) -> None:
    with pytest.raises(OperationalError, match="lock timeout"):
        ecriture(reservee)

    assert not reservee.staff.exists()


@pytest.mark.parametrize(
    ("creer", "ecriture"),
    [
        (
            lambda: creer_echeance([creer_selection()]),
            lambda echeance: enregistrer_echeance(
                DonneesEcheance(
                    nom_fr="Autre",
                    debut=date(2027, 3, 1),
                    precision="jour",
                    type="competition",
                    selections=list(echeance.selections.all()),
                ),
                echeance,
            ),
        ),
        (
            lambda: creer_resultat(creer_selection()),
            lambda resultat: enregistrer_resultat(
                DonneesResultat(selection=resultat.selection, rang=2, competition_fr="Autre", mois=date(2027, 3, 1)),
                resultat,
            ),
        ),
    ],
    ids=["echeance", "resultat"],
)
def test_l_ecriture_d_une_ligne_attend_son_verrou[M: models.Model](
    creer: Callable[[], M], ecriture: Callable[[M], object]
) -> None:
    objet = creer()
    avant = type(objet)._default_manager.values().get(pk=objet.pk)

    with tenue(objet), pytest.raises(OperationalError, match="lock timeout"):
        ecriture(objet)

    assert type(objet)._default_manager.values().get(pk=objet.pk) == avant


@pytest.mark.parametrize("porte", ["effectif", "categorie"])
def test_l_ecriture_jeunes_attend_le_verrou_des_joueurs(porte: str) -> None:
    categorie = "jeunes" if porte == "effectif" else "open"
    selection = creer_selection(categorie=categorie, publiee_le=None, etat="brouillon")
    joueur = creer_ligne(selection).joueur

    def ecrire() -> None:
        if porte == "effectif":
            enregistrer_effectif(selection, [DonneesLigne(joueur=joueur, statut="titulaire")])
        else:
            donnees = DonneesSelection(jeu=selection.jeu, categorie="jeunes", saison="2028")
            enregistrer_selection(donnees, selection)

    with tenue(joueur), pytest.raises(OperationalError, match="lock timeout"):
        ecrire()

    selection.refresh_from_db()
    joueur.refresh_from_db()
    assert (selection.categorie, selection.saison, joueur.mineur) == (categorie, "2026–2027", False)
