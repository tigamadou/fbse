"""Chaque écriture d'une sélection existante la réserve : deux écritures simultanées passent l'une après l'autre.

Une seconde connexion tient la ligne « FOR KEY SHARE » : un `UPDATE` ou l'ajout d'une ligne liée passeraient, seul un
`SELECT … FOR UPDATE` doit attendre. Le verrou n'est jamais rendu : l'attente bornée échoue à coup sûr.
"""

from collections.abc import Callable, Iterator

import pytest
from django.db import OperationalError, connection

from apps.selections.models import Selection
from apps.selections.services import (
    DonneesSelection,
    DonneesStaff,
    enregistrer_effectif,
    enregistrer_selection,
    enregistrer_staff,
    publier,
    retirer,
)
from apps.selections.tests.fabriques import creer_selection

pytestmark = pytest.mark.django_db(transaction=True)


@pytest.fixture
def reservee() -> Iterator[Selection]:
    """Une sélection publiée dont une autre connexion tient la ligne."""
    selection = creer_selection()
    autre = connection.copy()
    try:
        autre.set_autocommit(False)
        with autre.cursor() as curseur:
            curseur.execute(
                f"SELECT id FROM {Selection._meta.db_table} WHERE id = %s FOR KEY SHARE",
                [selection.pk],
            )
        with connection.cursor() as curseur:
            curseur.execute("SET lock_timeout = '500ms'")
        yield selection
    finally:
        autre.rollback()
        autre.close()
        with connection.cursor() as curseur:
            curseur.execute("RESET lock_timeout")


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
