"""La lecture du calendrier d'un mois. Les pages se lisent dans `selections.lecture.instantane()`."""

import calendar
import re
from collections.abc import Sequence
from dataclasses import dataclass
from datetime import date

from django.db.models import Max, Min

from apps.jeux.models import Jeu
from apps.tournois.annuaire import decaler_mois, filtrer_departement, filtrer_jeux, nom_sans_accent, non_annules
from apps.tournois.models import Tournoi

ANNEE_MIN, ANNEE_MAX = 2000, 2100
# « [0-9] » et non « \d », qui accepte les chiffres des autres écritures
MOIS = re.compile(r"([0-9]{4})-(0[1-9]|1[0-2])")


@dataclass(frozen=True, kw_only=True)
class CalendrierLu:
    mois: str
    # Vides au-delà du premier et du dernier mois à parcourir
    precedent: str | None
    suivant: str | None
    aujourdhui: date
    jours: list[tuple[date, list[str]]]
    # Par adresse ; seulement ceux que les jours citent
    tournois: dict[str, Tournoi]
    jeux: list[Jeu]


def _mois_demande(mois: str, aujourdhui: date) -> date:
    """Le premier jour du mois « AAAA-MM » ; celui d'aujourd'hui s'il est mal formé ou hors des années servies."""
    trouve = MOIS.fullmatch(mois)
    if trouve and ANNEE_MIN <= int(trouve[1]) <= ANNEE_MAX:
        return date(int(trouve[1]), int(trouve[2]), 1)
    return aujourdhui.replace(day=1)


def _ecrit(mois: date) -> str:
    return mois.strftime("%Y-%m")


def _bornes(aujourdhui: date) -> tuple[date, date]:
    """Le premier et le dernier mois occupés par un tournoi, sans filtre, élargis au mois d'aujourd'hui."""
    extremes = non_annules().aggregate(premier=Min("debut"), dernier=Max("fin"))
    premier = min(extremes["premier"] or aujourdhui, aujourdhui)
    dernier = max(extremes["dernier"] or aujourdhui, aujourdhui)
    # Jamais vers un mois que la route ne sert pas
    premier, dernier = max(premier, date(ANNEE_MIN, 1, 1)), min(dernier, date(ANNEE_MAX, 12, 1))
    return premier.replace(day=1), dernier.replace(day=1)


def calendrier(*, mois: str, jeux: Sequence[str], departement: str, aujourdhui: date) -> CalendrierLu:
    """Le mois en semaines entières ; une valeur inconnue est ignorée."""
    servi = _mois_demande(mois, aujourdhui)
    grille = list(calendar.Calendar(firstweekday=0).itermonthdates(servi.year, servi.month))
    actifs = list(Jeu.objects.filter(actif=True))

    # Ceux qui touchent la grille, terminés compris
    selection = non_annules().filter(debut__lte=grille[-1], fin__gte=grille[0])
    selection = filtrer_departement(filtrer_jeux(selection, jeux, actifs), departement)
    tournois = list(
        selection.select_related("lieu_accueil")
        .prefetch_related("liaisons__jeu")
        .order_by("debut", nom_sans_accent().asc(), "slug")
    )

    premier, dernier = _bornes(aujourdhui)
    precedent, suivant = decaler_mois(servi, -1), decaler_mois(servi, 1)
    return CalendrierLu(
        mois=_ecrit(servi),
        precedent=_ecrit(precedent) if precedent >= premier else None,
        suivant=_ecrit(suivant) if suivant <= dernier else None,
        aujourdhui=aujourdhui,
        jours=[(jour, [t.slug for t in tournois if t.debut <= jour <= t.fin]) for jour in grille],
        tournois={t.slug: t for t in tournois},
        jeux=actifs,
    )
