"""Services externes vers lesquels un lien court peut sortir du site (spec 3c, § 6).

`normaliser` est la barrière de sécurité : liste blanche de formes, et l'adresse rendue est reconstruite à partir de
morceaux validés, jamais une tranche libre du texte reçu.
"""

import re

from django.db import models


class Service(models.TextChoices):
    WHATSAPP = "wa", "WhatsApp"
    DISCORD = "dc", "Discord"
    TELEGRAM = "tg", "Telegram"
    FACEBOOK = "fb", "Facebook"
    TIKTOK = "tt", "TikTok"
    INSTAGRAM = "ig", "Instagram"


class AdresseRefusee(ValueError):
    """Son message ne contient jamais l'adresse, qui peut porter un numéro."""


# U+0021 à U+007E sans la barre inverse
CARACTERES = re.compile(r"[!-\[\]-~]+")
# Pas `urlsplit`, qui retire en silence des caractères ; les paramètres et le fragment sont jetés
ADRESSE = re.compile(r"(?i:https)://(?P<autorite>[^/?#]*)(?P<chemin>/[^?#]*)?(?:\?[^#]*)?(?:#.*)?")

WHATSAPP = re.compile(r"[A-Za-z0-9_-]{2,64}")
DISCORD = re.compile(r"[A-Za-z0-9-]{2,64}")
TELEGRAM = re.compile(r"[A-Za-z][A-Za-z0-9_]{3,31}")
# Au moins une lettre : sans elle, c'est un numéro
INVITATION = re.compile(r"(?=[0-9_-]*[A-Za-z])[A-Za-z0-9_-]{8,64}")
FACEBOOK = re.compile(r"[A-Za-z0-9._-]{2,100}")
TIKTOK = re.compile(r"[A-Za-z0-9._]{2,24}")
INSTAGRAM = re.compile(r"[A-Za-z0-9._]{1,30}")

# Par domaine : son service, puis les formes de chemin (partie fixe, morceau variable)
FORMES: dict[str, tuple[Service, tuple[tuple[str, re.Pattern[str]], ...]]] = {
    "chat.whatsapp.com": (Service.WHATSAPP, (("/", WHATSAPP),)),
    "whatsapp.com": (Service.WHATSAPP, (("/channel/", WHATSAPP),)),
    "discord.gg": (Service.DISCORD, (("/", DISCORD),)),
    "discord.com": (Service.DISCORD, (("/invite/", DISCORD),)),
    "t.me": (Service.TELEGRAM, (("/", TELEGRAM), ("/+", INVITATION), ("/joinchat/", INVITATION))),
    "facebook.com": (Service.FACEBOOK, (("/groups/", FACEBOOK), ("/", FACEBOOK))),
    "tiktok.com": (Service.TIKTOK, (("/@", TIKTOK),)),
    "instagram.com": (Service.INSTAGRAM, (("/", INSTAGRAM),)),
}

# Pages des services qui renvoient ailleurs ou ne sont pas un groupe ; comparés en minuscules
RESERVES: dict[Service, frozenset[str]] = {
    Service.WHATSAPP: frozenset(["share", "proxy", "send", "invite", "channel"]),
    Service.DISCORD: frozenset(
        ["share", "proxy", "invite", "oauth2", "api", "login", "register", "app", "channels", "download"]
    ),
    Service.TELEGRAM: frozenset(
        [
            "share",
            "proxy",
            "socks",
            "joinchat",
            "addstickers",
            "addemoji",
            "addlist",
            "addtheme",
            "login",
            "confirmphone",
            "setlanguage",
            "invoice",
            "boost",
            "giftcode",
            "contact",
            "msg_url",
        ]
    ),
    Service.FACEBOOK: frozenset(
        [
            "share",
            "sharer",
            "proxy",
            "dialog",
            "plugins",
            "login",
            "logout",
            "l",
            "r",
            "p",
            "tr",
            "me",
            "pg",
            "pages",
            "people",
            "profile",
            "groups",
            "feed",
            "discover",
            "create",
            "joins",
            "watch",
            "events",
            "marketplace",
            "messages",
            "story",
            "stories",
            "reel",
            "reels",
            "gaming",
            "help",
            "settings",
            "friends",
            "hashtag",
            "search",
            "recover",
            "reg",
            "checkpoint",
            "flx",
            "business",
            "ads",
            "policies",
            "privacy",
            "home",
            "public",
        ]
    ),
    Service.TIKTOK: frozenset(),
    Service.INSTAGRAM: frozenset(
        [
            "p",
            "reel",
            "reels",
            "tv",
            "s",
            "ar",
            "qr",
            "stories",
            "explore",
            "accounts",
            "direct",
            "share",
            "proxy",
            "about",
            "developer",
            "directory",
            "legal",
            "privacy",
            "help",
            "press",
            "web",
            "api",
            "oauth",
            "challenge",
            "emails",
            "session",
            "invites",
        ]
    ),
}


def _admis(service: Service, morceau: str) -> bool:
    nom = morceau.lower()
    # Au moins une lettre ou un chiffre : ni « . » ni « .. »
    if not any(c.isalnum() for c in nom) or nom in RESERVES[service]:
        return False
    return not (service == Service.FACEBOOK and nom.endswith(".php"))


def normaliser(service: str, adresse: str) -> str:
    """L'adresse reconstruite si elle suit une forme admise pour `service`, sinon `AdresseRefusee`."""
    if service not in Service.values:
        raise AdresseRefusee("Service inconnu")
    # Avant toute mise en minuscules : le signe Kelvin deviendrait « k »
    if not CARACTERES.fullmatch(adresse):
        raise AdresseRefusee("Caractère interdit dans l'adresse")
    parties = ADRESSE.fullmatch(adresse)
    if parties is None:
        raise AdresseRefusee("L'adresse doit commencer par https://")

    domaine = parties["autorite"].lower().removeprefix("www.")
    attendu, formes = FORMES.get(domaine, (None, ()))
    if attendu != service:
        raise AdresseRefusee("Domaine non admis pour ce service")

    chemin = (parties["chemin"] or "").removesuffix("/")
    for fixe, forme in formes:
        morceau = chemin.removeprefix(fixe)
        if chemin.startswith(fixe) and forme.fullmatch(morceau) and _admis(attendu, morceau):
            return f"https://{domaine}{fixe}{morceau}"
    raise AdresseRefusee("Chemin non admis pour ce service")
