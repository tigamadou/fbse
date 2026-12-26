"""Lecture publique des joueurs."""

from django.db.models import QuerySet

from apps.joueurs.models import Joueur
from apps.selections.mineurs import RegleMineurs


def affichables() -> QuerySet[Joueur]:
    """Joueurs publiables ; employé par toute lecture publique."""
    # Sous-requête : la règle est jugée par la même instruction SQL que la lecture
    return Joueur.objects.exclude(pk__in=RegleMineurs.retenus().values("pk"))
