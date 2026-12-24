"""Adresse IP du visiteur, telle que la garantit le proxy."""

from ipaddress import IPv6Address, ip_address

from django.http import HttpRequest


def _normaliser(candidat: str) -> str:
    """Forme canonique d'une adresse IP, ou "" si le texte n'en est pas une."""
    try:
        adresse = ip_address(candidat.strip())
    except ValueError:
        return ""
    if isinstance(adresse, IPv6Address):
        if adresse.ipv4_mapped is not None:
            return str(adresse.ipv4_mapped)
        adresse = IPv6Address(int(adresse))  # sans la zone (« %eth0 »)
    return str(adresse)


def adresse_visiteur(request: HttpRequest) -> str:
    """Dernière valeur de X-Forwarded-For, sinon REMOTE_ADDR, sinon "".

    Garantie : Caddy, seule entrée, écrase l'en-tête reçu d'un visiteur (aucun `trusted_proxies`) et le site recopie
    celui qu'il a reçu de Caddy. Les valeurs précédentes de la liste sont falsifiables : on n'y remonte jamais.
    """
    derniere = request.META.get("HTTP_X_FORWARDED_FOR", "").rsplit(",", 1)[-1]
    return _normaliser(derniere) or _normaliser(request.META.get("REMOTE_ADDR", ""))
