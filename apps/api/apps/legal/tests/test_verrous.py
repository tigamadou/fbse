"""Deux écritures simultanées passent l'une après l'autre.

Une seconde connexion tient un verrou qu'elle ne rend jamais : l'attente bornée échoue à coup sûr. La ligne est tenue
« FOR KEY SHARE » : un `UPDATE` passerait, seul un `SELECT … FOR UPDATE` doit attendre. La publication réserve en plus
le document, car avant la première il n'y a aucune ligne publiée à verrouiller.
"""

from collections.abc import Callable, Iterator
from contextlib import contextmanager
from typing import Any

import pytest
from django.db import OperationalError, connection

from apps.legal.models import Version
from apps.legal.services import enregistrer_version, publier, supprimer
from apps.legal.tests.fabriques import creer_version, donnees

pytestmark = pytest.mark.django_db(transaction=True)


@contextmanager
def tenu(requete: str, parametres: list[Any]) -> Iterator[None]:
    """Une autre connexion garde le verrou que prend la requête."""
    autre = connection.copy()
    try:
        autre.set_autocommit(False)
        with autre.cursor() as curseur:
            curseur.execute(requete, parametres)
        with connection.cursor() as curseur:
            curseur.execute("SET lock_timeout = '500ms'")
        yield
    finally:
        autre.rollback()
        autre.close()
        with connection.cursor() as curseur:
            curseur.execute("RESET lock_timeout")


def test_la_publication_attend_le_verrou_du_document() -> None:
    cgu = creer_version()
    autre = creer_version(document="confidentialite")

    with tenu("SELECT pg_advisory_xact_lock(hashtextextended(%s, 0))", ["legal:cgu"]):
        with pytest.raises(OperationalError, match="lock timeout"):
            publier(cgu)
        publier(autre)

    assert dict(Version.objects.values_list("document", "publiee")) == {"cgu": False, "confidentialite": True}


@pytest.mark.parametrize(
    "ecriture",
    [lambda version: enregistrer_version(donnees(numero="2.0"), version), publier, supprimer],
    ids=["modifier", "publier", "supprimer"],
)
def test_l_ecriture_attend_le_verrou_de_la_ligne(ecriture: Callable[[Version], object]) -> None:
    version = creer_version()
    avant = Version.objects.values().get()
    ligne = f"SELECT id FROM {Version._meta.db_table} WHERE id = %s FOR KEY SHARE"

    with tenu(ligne, [version.pk]), pytest.raises(OperationalError, match="lock timeout"):
        ecriture(version)

    assert Version.objects.values().get() == avant
