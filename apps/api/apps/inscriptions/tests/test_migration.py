"""Les tables et les déclencheurs se posent, se retirent sans reste et se reposent."""

from collections.abc import Iterator

import pytest
from django.db import connection
from django.db.migrations.executor import MigrationExecutor

pytestmark = pytest.mark.django_db(transaction=True)

VIDE = ("inscriptions", None)
TABLES = ("inscriptions", "0001_initial")
DECLENCHEURS = ("inscriptions", "0002_declencheurs")
TABLES_ATTENDUES = {"inscriptions_inscription", "inscriptions_aligne"}
# Nom de chaque déclencheur, qui est aussi celui de sa fonction, et sa table
DECLENCHEURS_ATTENDUS = {
    "inscriptions_verifier_inscription": "inscriptions_inscription",
    "inscriptions_verifier_aligne": "inscriptions_aligne",
    "inscriptions_verifier_epreuve": "tournois_tournoijeu",
}


def releve() -> tuple[set[str], dict[str, str], set[str]]:
    """Tables, déclencheurs et fonctions de l'app présents dans la base."""
    with connection.cursor() as curseur:
        tables = {t for t in connection.introspection.table_names(curseur) if t.startswith("inscriptions_")}
        curseur.execute(
            "SELECT tgname, tgrelid::regclass::text FROM pg_trigger "
            "WHERE NOT tgisinternal AND starts_with(tgname, 'inscriptions_')"
        )
        declencheurs = dict(curseur.fetchall())
        curseur.execute("SELECT proname FROM pg_proc WHERE starts_with(proname, 'inscriptions_')")
        fonctions = {nom for (nom,) in curseur.fetchall()}
    return tables, declencheurs, fonctions


def migrer(cible: tuple[str, str | None]) -> None:
    MigrationExecutor(connection).migrate([cible])


@pytest.fixture
def a_jour() -> Iterator[None]:
    try:
        yield
    finally:
        executeur = MigrationExecutor(connection)
        executeur.migrate(executeur.loader.graph.leaf_nodes())


@pytest.mark.usefixtures("a_jour")
def test_aller_retour_aller() -> None:
    complet = (TABLES_ATTENDUES, DECLENCHEURS_ATTENDUS, set(DECLENCHEURS_ATTENDUS))

    for _ in range(2):
        migrer(VIDE)
        assert releve() == (set(), {}, set())
        migrer(TABLES)
        assert releve() == (TABLES_ATTENDUES, {}, set())
        migrer(DECLENCHEURS)
        assert releve() == complet

    migrer(TABLES)
    assert releve() == (TABLES_ATTENDUES, {}, set())
    migrer(DECLENCHEURS)
    assert releve() == complet
