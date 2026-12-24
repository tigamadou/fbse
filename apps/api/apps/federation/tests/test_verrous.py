"""L'écriture d'une ligne existante la réserve : deux écritures simultanées passent l'une après l'autre.

Une seconde connexion tient la ligne « FOR KEY SHARE » : un `UPDATE` passerait, seul un `SELECT … FOR UPDATE` doit
attendre. Le verrou n'est jamais rendu : l'attente bornée échoue à coup sûr. Aucune colonne unique ne change : sur
elle, l'`UPDATE` attendrait à lui seul.
"""

from collections.abc import Callable, Iterator
from contextlib import contextmanager
from datetime import date

import pytest
from django.db import OperationalError, connection, models

from apps.federation.services import (
    DonneesCommission,
    DonneesDateCle,
    DonneesLigue,
    DonneesMembre,
    enregistrer_commission,
    enregistrer_date_cle,
    enregistrer_ligue,
    enregistrer_mandat,
    enregistrer_membre,
)
from apps.federation.tests.fabriques import (
    creer_commission,
    creer_date_cle,
    creer_ligue,
    creer_mandat,
    creer_membre,
)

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


@pytest.mark.parametrize(
    ("creer", "ecriture"),
    [
        (
            creer_date_cle,
            lambda objet: enregistrer_date_cle(
                DonneesDateCle(mois=date(2024, 5, 1), titre_fr="Titre", texte_fr="Autre"), objet
            ),
        ),
        (
            creer_membre,
            lambda objet: enregistrer_membre(
                DonneesMembre(nom="Prénom Nom", fonction_fr="Autre", presentation_fr="Autre"), objet
            ),
        ),
        (
            creer_commission,
            lambda objet: enregistrer_commission(
                DonneesCommission(
                    nom_fr="Autre", role_fr="Autre", description_fr="Autre", presidence="Prénom Nom", membres=9
                ),
                objet,
            ),
        ),
        (
            creer_ligue,
            lambda objet: enregistrer_ligue(DonneesLigue(departement=objet.departement, etat="en-creation")),
        ),
        (creer_mandat, lambda _: enregistrer_mandat(2029, 2033)),
    ],
    ids=["date-cle", "membre", "commission", "ligue", "mandat"],
)
def test_l_ecriture_attend_le_verrou[M: models.Model](
    creer: Callable[[], M], ecriture: Callable[[M], object]
) -> None:
    objet = creer()
    avant = type(objet)._default_manager.values().get(pk=objet.pk)

    with tenue(objet), pytest.raises(OperationalError, match="lock timeout"):
        ecriture(objet)

    assert type(objet)._default_manager.values().get(pk=objet.pk) == avant
