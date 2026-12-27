"""Lecture des tournois : les statuts et les nombres que les autres apps partagent."""

from django.db.models import Count, Q

from apps.tournois.models import Tournoi

# Ni brouillon, ni à venir, ni annulé
ORGANISES = (Tournoi.Statut.EN_COURS, Tournoi.Statut.TERMINE)
# Ni brouillon, ni terminé, ni annulé
ANNONCES = (Tournoi.Statut.EN_COURS, Tournoi.Statut.A_VENIR, Tournoi.Statut.INSCRIPTIONS_OUVERTES)


def nombre_organises() -> Count:
    """Le nombre de tournois organisés, pour « annotate() »."""
    return Count("tournois", filter=Q(tournois__statut__in=ORGANISES), distinct=True)
