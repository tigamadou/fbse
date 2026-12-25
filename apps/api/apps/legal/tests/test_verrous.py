"""Deux écritures simultanées passent l'une après l'autre.

Une seconde connexion tient un verrou qu'elle ne rend jamais : l'attente bornée échoue à coup sûr. La ligne est tenue
« FOR KEY SHARE » : un `UPDATE` passerait, seul un `SELECT … FOR UPDATE` doit attendre. La publication réserve en plus
le document, car avant la première il n'y a aucune ligne publiée à verrouiller.

Pour l'ordre entre ce verrou et le contrôle du numéro, la première transaction est au contraire validée : dès que la
seconde publication attend.
"""

import time
from collections.abc import Callable, Iterator
from concurrent.futures import Future, ThreadPoolExecutor
from contextlib import contextmanager
from typing import Any

import pytest
from django.db import OperationalError, connection, transaction

from apps.legal.models import Version
from apps.legal.services import VersionRefusee, enregistrer_version, publier, supprimer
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


def attendre_un_verrou_consultatif(ecriture: Future[None]) -> None:
    """Rend la main dès qu'une connexion à la base de test attend un verrou consultatif ; attente bornée."""
    attente = (
        "SELECT EXISTS (SELECT 1 FROM pg_locks WHERE locktype = 'advisory' AND NOT granted "
        "AND database = (SELECT oid FROM pg_database WHERE datname = current_database()))"
    )
    limite = time.monotonic() + 10
    with connection.cursor() as curseur:
        while not ecriture.done() and time.monotonic() < limite:
            curseur.execute(attente)
            if curseur.fetchone() == (True,):
                return
    pytest.fail("La seconde publication n'a pas attendu le verrou du document")


def test_le_numero_est_controle_apres_le_verrou_du_document() -> None:
    inferieure = creer_version(numero="1.1")
    superieure = creer_version(numero="1.2")

    def publier_a_cote() -> None:
        # Un fil a sa propre connexion
        try:
            publier(inferieure)
        finally:
            connection.close()

    with ThreadPoolExecutor(max_workers=1) as fil:
        with transaction.atomic():
            publier(superieure)
            seconde = fil.submit(publier_a_cote)
            attendre_un_verrou_consultatif(seconde)
        with pytest.raises(VersionRefusee, match="supérieur"):
            seconde.result(timeout=10)

    assert dict(Version.objects.values_list("mineur", "publiee")) == {1: False, 2: True}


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
