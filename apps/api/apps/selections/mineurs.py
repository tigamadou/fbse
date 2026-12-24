"""Règle des mineurs (spec 2b, § 8) : voir README.md."""

from django.db.models import Q

from apps.joueurs.models import Joueur
from apps.selections.models import Selection


class RegleMineurs:
    """Seul endroit qui décide qui est traité comme mineur et ce qui est retenu."""

    def __init__(self, mineurs: frozenset[int]) -> None:
        self._mineurs = mineurs

    @classmethod
    def charger(cls) -> "RegleMineurs":
        """Joueurs marqués, ou inscrits dans une sélection Jeunes quel que soit son état. Une requête."""
        jeunes = Q(effectifs__selection__categorie=Selection.Categorie.JEUNES)
        return cls(frozenset(Joueur.objects.filter(Q(mineur=True) | jeunes).values_list("pk", flat=True)))

    def est_retenu(self, joueur: Joueur) -> bool:
        return joueur.pk in self._mineurs
