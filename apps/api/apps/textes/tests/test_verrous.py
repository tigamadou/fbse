"""Chaque écriture d'un document existant le réserve : deux écritures simultanées passent l'une après l'autre.

Une seconde connexion tient la ligne « FOR KEY SHARE » : un `UPDATE` passerait, seul un `SELECT … FOR UPDATE` doit
attendre. Le verrou n'est jamais rendu : l'attente bornée échoue à coup sûr.
"""

from collections.abc import Callable, Iterator
from contextlib import contextmanager
from datetime import date

import pytest
from django.db import OperationalError, connection

from apps.textes.models import Document
from apps.textes.services import DonneesDocument, enregistrer_document, publier, retirer
from apps.textes.tests.fabriques import creer_document

pytestmark = pytest.mark.django_db(transaction=True)


@contextmanager
def reserve(document: Document) -> Iterator[None]:
    """Une autre connexion tient la ligne du document."""
    autre = connection.copy()
    try:
        autre.set_autocommit(False)
        with autre.cursor() as curseur:
            curseur.execute(f"SELECT id FROM {Document._meta.db_table} WHERE id = %s FOR KEY SHARE", [document.pk])
        with connection.cursor() as curseur:
            curseur.execute("SET lock_timeout = '500ms'")
        yield
    finally:
        autre.rollback()
        autre.close()
        with connection.cursor() as curseur:
            curseur.execute("RESET lock_timeout")


def modifier(document: Document) -> None:
    donnees = DonneesDocument(famille="statuts", titre_fr="Nouveau titre", adopte_le=date(2026, 5, 1))
    enregistrer_document(donnees, document=document)


@pytest.mark.parametrize(
    ("publie", "ecriture"),
    [(False, modifier), (True, modifier), (False, publier), (True, retirer)],
    ids=["modifier-brouillon", "modifier-publie", "publier", "retirer"],
)
def test_l_ecriture_attend_le_verrou(publie: bool, ecriture: Callable[[Document], object]) -> None:
    document = creer_document(publie=publie)
    avant = Document.objects.filter(pk=document.pk).values().get()

    with reserve(document), pytest.raises(OperationalError, match="lock timeout"):
        ecriture(document)

    assert Document.objects.filter(pk=document.pk).values().get() == avant
