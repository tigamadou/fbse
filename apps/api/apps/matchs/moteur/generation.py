"""Matchs d'une phase, à partir de ses participants rangés par tête de série."""

from collections.abc import Mapping, Sequence

from .elimination import generer_elimination
from .poules import generer_poules
from .types import MatchPrevu, Reglage


def generer(
    participants: Sequence[int], reglage: Reglage, origines: Mapping[int, int] | None = None
) -> list[MatchPrevu]:
    """« origines » : poule de chaque qualifié, pour les tableaux. Moins de deux participants : aucun match."""
    if len(participants) < 2:
        return []
    if reglage.format in ("poules", "championnat"):
        return generer_poules(participants, reglage)
    return generer_elimination(participants, reglage, origines)
