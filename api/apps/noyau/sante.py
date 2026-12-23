"""État des services dont dépend l'API."""

import logging
from collections.abc import Callable

from django.core.cache import cache
from django.db import connection

journal = logging.getLogger(__name__)


def _base() -> None:
    with connection.cursor() as curseur:
        curseur.execute("SELECT 1")


def _cache() -> None:
    cache.get("sante")


CONTROLES: dict[str, Callable[[], None]] = {"base": _base, "cache": _cache}


def etat_des_services() -> dict[str, bool]:
    etats = {}
    for nom, controle in CONTROLES.items():
        try:
            controle()
            etats[nom] = True
        except Exception:  # toute panne d'un service, quelle qu'elle soit, le déclare indisponible
            journal.warning("Service « %s » indisponible", nom, exc_info=True)
            etats[nom] = False
    return etats
