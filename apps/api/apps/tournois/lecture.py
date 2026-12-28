"""Lecture des tournois : les statuts, les nombres et les listes que les autres apps partagent.

N'importe que Django et les modèles des tournois : toute app peut lire ce module sans cycle.
"""

from dataclasses import dataclass

from django.db.models import Case, Count, Q, QuerySet, Value, When

from apps.tournois.models import Tournoi

# Ni brouillon, ni à venir, ni annulé
ORGANISES = (Tournoi.Statut.EN_COURS, Tournoi.Statut.TERMINE)
# Ni brouillon, ni terminé, ni annulé
ANNONCES = (Tournoi.Statut.EN_COURS, Tournoi.Statut.A_VENIR, Tournoi.Statut.INSCRIPTIONS_OUVERTES)
A_VENIR_MAX, PASSES_MAX = 3, 6


@dataclass(frozen=True, kw_only=True)
class Rattaches:
    """Les tournois d'un lieu ou d'une communauté : le nombre d'organisés et les deux listes montrées."""

    nombre: int
    a_venir: list[Tournoi]
    passes: list[Tournoi]


def nombre_organises() -> Count:
    """Le nombre de tournois organisés, pour « annotate() »."""
    return Count("tournois", filter=Q(tournois__statut__in=ORGANISES), distinct=True)


def rattaches(tournois: QuerySet[Tournoi]) -> Rattaches:
    """Les tournois en cours viennent en tête des annoncés. À lire dans un instantané."""
    en_cours_d_abord = Case(When(statut=Tournoi.Statut.EN_COURS, then=Value(0)), default=Value(1))
    a_venir = tournois.filter(statut__in=ANNONCES).order_by(en_cours_d_abord, "debut", "pk")
    passes = tournois.filter(statut=Tournoi.Statut.TERMINE).order_by("-fin", "-debut", "-pk")
    return Rattaches(
        nombre=tournois.filter(statut__in=ORGANISES).count(),
        a_venir=list(a_venir[:A_VENIR_MAX]),
        passes=list(passes[:PASSES_MAX]),
    )
