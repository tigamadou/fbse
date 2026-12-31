"""Lecture des matchs, pour les services et pour les pages. N'importe que Django, les modèles et le moteur."""

from apps.matchs.models import Match
from apps.matchs.moteur import MatchPrevu, Origine


def prevu(match: Match) -> MatchPrevu:
    """La ligne telle que le moteur la lit."""
    return MatchPrevu(
        cle=match.cle,
        tableau=match.tableau,
        groupe=match.groupe,
        tour=match.tour,
        position=match.position,
        journee=match.journee,
        manches=match.manches,
        a=Origine(match.origine_a_genre, match.origine_a_valeur),
        b=Origine(match.origine_b_genre, match.origine_b_valeur),
        conditionnel=match.conditionnel,
    )
