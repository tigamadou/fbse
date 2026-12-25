"""Outils des tests d'écritures simultanées, pour les joueurs et les teams."""

from collections.abc import Callable, Iterator
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from typing import Any

from django.db import connection, models


@contextmanager
def tenue(objet: models.Model) -> Iterator[None]:
    """Une autre connexion tient la ligne « FOR KEY SHARE » : seul un `SELECT … FOR UPDATE` doit attendre."""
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


@contextmanager
def avant_insertion(table: str, ecriture: Callable[[], None]) -> Iterator[None]:
    """`ecriture` est validée par un autre fil juste avant le premier INSERT dans `table`."""
    faites: list[bool] = []

    def ecrire() -> None:
        try:
            ecriture()
        finally:
            connection.close()

    def intercaler(executer: Callable[..., Any], sql: str, *reste: Any) -> Any:
        if not faites and f'INSERT INTO "{table}"' in sql:
            faites.append(True)
            with ThreadPoolExecutor(max_workers=1) as fil:
                fil.submit(ecrire).result()
        return executer(sql, *reste)

    with connection.execute_wrapper(intercaler):
        yield
    assert faites
