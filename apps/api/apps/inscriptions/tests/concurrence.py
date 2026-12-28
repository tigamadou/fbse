"""Deux connexions : la seconde écrit pendant que la première, qui a écrit, n'a pas encore validé."""

import threading
import time
from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor

from django.db import connection, transaction

DELAI = 10


def devancer(
    premiere: Callable[[], object], seconde: Callable[[], object], *, annuler: bool = False
) -> Exception | None:
    """L'erreur de `seconde`, lancée une fois `premiere` écrite, et vue bloquée avant que celle-ci finisse.

    `annuler` : la transaction de `premiere` est abandonnée au lieu d'être validée.
    """
    ecrit, lacher, publie = threading.Event(), threading.Event(), threading.Event()
    processus: list[int] = []

    def tenir() -> None:
        try:
            with transaction.atomic():
                premiere()
                ecrit.set()
                assert lacher.wait(DELAI), "la première n'a jamais été libérée"
                transaction.set_rollback(annuler)
        finally:
            ecrit.set()
            connection.close()

    def suivre() -> Exception | None:
        try:
            assert ecrit.wait(DELAI), "la première n'a rien écrit"
            with connection.cursor() as curseur:
                curseur.execute("SELECT pg_backend_pid()")
                processus.append(curseur.fetchone()[0])
            publie.set()
            try:
                seconde()
            except Exception as erreur:
                return erreur
            return None
        finally:
            publie.set()
            connection.close()

    with ThreadPoolExecutor(max_workers=2) as fils:
        a = fils.submit(tenir)
        b = fils.submit(suivre)
        try:
            assert publie.wait(DELAI), "la seconde n'a pas démarré"
            echeance = time.monotonic() + DELAI
            bloquee = False
            while not bloquee and not b.done() and not a.done() and time.monotonic() < echeance:
                with connection.cursor() as curseur:
                    curseur.execute("SELECT cardinality(pg_blocking_pids(%s)) > 0", [processus[0]])
                    bloquee = curseur.fetchone()[0]
        finally:
            lacher.set()
        a.result()
        erreur = b.result()
    assert bloquee, f"la seconde n'a pas attendu la première : {erreur!r}"
    return erreur
