"""Le fichier d'agenda d'un tournoi (RFC 5545), sans dépendance ni requête.

Le site ne connaît pas l'heure de fin : avec une heure de début, l'événement va jusqu'à la fin du dernier jour.
"""

import unicodedata
from datetime import UTC, date, datetime, time, timedelta

from django.conf import settings
from django.utils import timezone

from apps.noyau.traduction import Langue, traduit
from apps.tournois.lecture import langue_du_tournoi, lieu_affiche
from apps.tournois.models import Tournoi

# En octets, fin de ligne non comprise
LIGNE_MAX = 75


def echapper(texte: str) -> str:
    """Valeur d'une propriété de type texte : aucune ne peut ouvrir une ligne."""
    # La barre d'abord, sinon celles des autres échappements seraient doublées
    for caractere in ("\\", ";", ","):
        texte = texte.replace(caractere, f"\\{caractere}")
    texte = texte.replace("\r\n", "\n").replace("\r", "\n")
    propre = "".join(c for c in texte if c in "\n\t" or unicodedata.category(c) != "Cc")
    return propre.replace("\n", "\\n")


def plier(ligne: str) -> str:
    """Coupe entre deux caractères ; une suite commence par une espace, qui compte."""
    morceaux, courant, taille = [], "", 0
    for caractere in ligne:
        octets = len(caractere.encode())
        if taille + octets > LIGNE_MAX:
            morceaux.append(courant)
            courant, taille = " ", 1
        courant += caractere
        taille += octets
    return "\r\n".join([*morceaux, courant])


def _instant(moment: datetime) -> str:
    return moment.astimezone(UTC).strftime("%Y%m%dT%H%M%SZ")


def _au_benin(jour: date, heure: time) -> str:
    return _instant(datetime.combine(jour, heure, tzinfo=timezone.get_default_timezone()))


def _dates(tournoi: Tournoi) -> list[str]:
    # La fin est exclue : le lendemain du dernier jour
    lendemain = tournoi.fin + timedelta(days=1)
    if tournoi.heure is None:
        return [f"DTSTART;VALUE=DATE:{tournoi.debut:%Y%m%d}", f"DTEND;VALUE=DATE:{lendemain:%Y%m%d}"]
    return [f"DTSTART:{_au_benin(tournoi.debut, tournoi.heure)}", f"DTEND:{_au_benin(lendemain, time.min)}"]


def fichier_agenda(tournoi: Tournoi, langue: Langue, *, horodatage: datetime) -> bytes:
    """Le lieu d'accueil du tournoi est à précharger."""
    servie = langue_du_tournoi(tournoi, langue)
    # La page suit la langue demandée, les textes celle du tournoi
    prefixe = "/en" if langue == "en" else ""
    lignes = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//FBSE//Tournois//FR",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        # Ni la langue, ni l'adresse de la page, ni l'environnement : un second ajout remplace le premier
        f"UID:tournoi-{tournoi.pk}@fbse.bj",
        f"DTSTAMP:{_instant(horodatage)}",
        *_dates(tournoi),
        f"SUMMARY:{echapper(traduit(tournoi, 'nom', servie))}",
        f"LOCATION:{echapper(lieu_affiche(tournoi, servie))}",
        # Une adresse, pas un texte : non échappée
        f"URL:{settings.SITE_URL}{prefixe}/tournois/{tournoi.slug}",
        "END:VEVENT",
        "END:VCALENDAR",
    ]
    return "".join(f"{plier(ligne)}\r\n" for ligne in lignes).encode()
