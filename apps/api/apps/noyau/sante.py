"""État des services dont dépend l'API."""

import logging
from collections.abc import Callable

from django.conf import settings
from django.core.cache import cache
from django.db import connection

from apps.noyau.stockage import client_s3

journal = logging.getLogger(__name__)


def _base() -> None:
    with connection.cursor() as curseur:
        curseur.execute("SELECT 1")


def _cache() -> None:
    cache.get("sante")


def _stockage() -> None:
    client_s3().head_bucket(Bucket=settings.AWS_STORAGE_BUCKET_NAME)


CONTROLES: dict[str, Callable[[], None]] = {"base": _base, "cache": _cache, "stockage": _stockage}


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
