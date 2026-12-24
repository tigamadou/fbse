"""Limites d'envoi du formulaire : par adresse IP et par adresse e-mail, fenêtre d'une heure ouverte au premier envoi.

Compteurs en cache, sous une empreinte : ni IP ni adresse en clair. Redis en panne : l'envoi est accepté, ne rien
perdre passe avant la limite.
"""

import logging
from contextlib import suppress
from hashlib import sha256
from ipaddress import IPv6Address, ip_address, ip_network

from django.core.cache import cache
from redis.exceptions import RedisError

DUREE = 3600
PAR_IP = 5
PAR_COURRIEL = 3
INDISPONIBLES = "Limites d'envoi indisponibles"

journal = logging.getLogger(__name__)


def _visiteur(ip: str) -> str:
    """En IPv6, le réseau /64 : un visiteur y change d'adresse à volonté. Les inconnus partagent un compteur."""
    if not ip:
        return "inconnue"
    if isinstance(ip_address(ip), IPv6Address):
        return str(ip_network(f"{ip}/64", strict=False))
    return ip


def _cle(genre: str, valeur: str) -> str:
    return f"contact:limite:{genre}:{sha256(valeur.encode()).hexdigest()}"


def _compteurs(ip: str, courriel: str) -> list[tuple[str, int]]:
    return [(_cle("ip", _visiteur(ip)), PAR_IP), (_cle("courriel", courriel.casefold()), PAR_COURRIEL)]


def _incrementer(cle: str) -> int:
    """Atomique : deux envois simultanés ne prennent pas la même place."""
    cache.add(cle, 0, DUREE)
    nombre = cache.incr(cle)
    if nombre == 1:
        # Clé expirée entre les deux appels : « incr » l'aurait recréée sans échéance
        cache.touch(cle, DUREE)
    return nombre


def _compter(cle: str) -> int:
    try:
        return _incrementer(cle)
    except ValueError:  # expirée entre « add » et « incr »
        return _incrementer(cle)


def _rendre(cles: list[str]) -> None:
    for cle in cles:
        # ValueError : fenêtre déjà close
        with suppress(ValueError):
            cache.decr(cle)


def reserver(ip: str, courriel: str) -> bool:
    """Prend une place dans chaque compteur, ou dans aucun : un envoi refusé ne consomme rien."""
    prises: list[str] = []
    try:
        for cle, limite in _compteurs(ip, courriel):
            nombre = _compter(cle)
            prises.append(cle)
            if nombre > limite:
                _rendre(prises)
                return False
    except RedisError:
        journal.warning(INDISPONIBLES)
    return True


def liberer(ip: str, courriel: str) -> None:
    """Rend les places d'un envoi qui n'a pas abouti."""
    try:
        _rendre([cle for cle, _ in _compteurs(ip, courriel)])
    except RedisError:
        journal.warning(INDISPONIBLES)
