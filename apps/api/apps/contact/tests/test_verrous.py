"""Verrous du contact, observés par une seconde connexion.

Pour une écriture, elle tient la ligne « FOR KEY SHARE » : un `UPDATE` passerait, seul un `SELECT … FOR UPDATE` doit
attendre. Le verrou n'est jamais rendu : l'attente bornée échoue à coup sûr.
"""

from collections.abc import Callable, Iterator
from contextlib import contextmanager
from datetime import UTC, datetime

import pytest
from django.db import OperationalError, connection, models

from apps.contact.models import Coordonnees, Destinataire, Message, Question
from apps.contact.services import enregistrer_question, purger, regler_destinataire
from apps.contact.tests.fabriques import coordonnees, message, question

pytestmark = pytest.mark.django_db(transaction=True)

MAINTENANT = datetime(2026, 12, 24, 3, 30, tzinfo=UTC)


@contextmanager
def tenue(objet: models.Model, verrou: str) -> Iterator[None]:
    """Une autre connexion tient la ligne ; celle du test n'attend pas plus d'une demi-seconde."""
    autre = connection.copy()
    try:
        autre.set_autocommit(False)
        with autre.cursor() as curseur:
            curseur.execute(f"SELECT id FROM {objet._meta.db_table} WHERE id = %s {verrou}", [objet.pk])
        with connection.cursor() as curseur:
            curseur.execute("SET lock_timeout = '500ms'")
        yield
    finally:
        autre.rollback()
        autre.close()
        with connection.cursor() as curseur:
            curseur.execute("RESET lock_timeout")


def reecrire_la_question() -> tuple[Question, Callable[[], object]]:
    existante = question()
    return existante, lambda: enregistrer_question(question_fr="Où ?", reponse_fr="Ici.", question=existante)


def remplacer_les_coordonnees() -> tuple[Coordonnees, Callable[[], object]]:
    return coordonnees(), lambda: coordonnees(siege_fr="Autre siège")


def remplacer_un_destinataire() -> tuple[Destinataire, Callable[[], object]]:
    existant = regler_destinataire("presse", "a@fbse.test")
    return existant, lambda: regler_destinataire("presse", "b@fbse.test")


@pytest.mark.parametrize(
    "preparer",
    [reecrire_la_question, remplacer_les_coordonnees, remplacer_un_destinataire],
    ids=["question", "coordonnees", "destinataire"],
)
def test_l_ecriture_attend_le_verrou(preparer: Callable[[], tuple[models.Model, Callable[[], object]]]) -> None:
    objet, ecrire = preparer()

    with tenue(objet, "FOR KEY SHARE"), pytest.raises(OperationalError, match="lock timeout"):
        ecrire()


def test_la_purge_laisse_un_message_tenu_par_une_autre() -> None:
    echu = message(recu_le=MAINTENANT.replace(year=2025))

    # Une première purge tient la ligne : la seconde ne l'attend pas et ne touche à rien
    with tenue(echu, "FOR UPDATE"):
        assert purger(MAINTENANT) == 0
        assert echu.envois.count() == 2

    assert purger(MAINTENANT) == 1
    assert not Message.objects.exists()
