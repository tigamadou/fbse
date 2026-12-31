"""Poules et championnat : répartition en serpent et calendrier par la méthode du cercle."""

from collections.abc import Sequence

from .types import MatchPrevu, Origine, Reglage


def generer_poules(participants: Sequence[int], reglage: Reglage) -> list[MatchPrevu]:
    championnat = reglage.format == "championnat"
    rencontres = []  # (tour, groupe, position, a, b)
    for groupe, membres in enumerate(_serpent(participants, reglage.poules), start=1):
        tours = _cercle(membres)
        if reglage.aller_retour:
            tours += [[(b, a) for a, b in paires] for paires in tours]
        for tour, paires in enumerate(tours, start=1):
            rencontres += [(tour, groupe, position, a, b) for position, (a, b) in enumerate(paires, start=1)]
    return [
        MatchPrevu(
            cle=cle,
            tableau="poule",
            groupe=groupe,
            tour=tour,
            position=position,
            journee=tour if championnat else None,
            manches=reglage.manches,
            a=Origine("participant", a),
            b=Origine("participant", b),
            conditionnel=False,
        )
        for cle, (tour, groupe, position, a, b) in enumerate(sorted(rencontres), start=1)
    ]


def _serpent(participants: Sequence[int], poules: int) -> list[list[int]]:
    """Les têtes de série vont de la première poule à la dernière, puis reviennent."""
    groupes: list[list[int]] = [[] for _ in range(poules)]
    for place, participant in enumerate(participants):
        rangee, colonne = divmod(place, poules)
        groupes[colonne if rangee % 2 == 0 else poules - 1 - colonne].append(participant)
    return groupes


def _cercle(membres: Sequence[int]) -> list[list[tuple[int, int]]]:
    """Paires de chaque tour : le premier reste en place, les autres tournent. Impair : un repos par tour."""
    cercle: list[int | None] = [*membres, None] if len(membres) % 2 else list(membres)
    tours = []
    for _ in range(len(cercle) - 1):
        paires = zip(cercle[: len(cercle) // 2], cercle[::-1], strict=False)
        tours.append([(a, b) for a, b in paires if a is not None and b is not None])
        cercle = [cercle[0], cercle[-1], *cercle[1:-1]]
    return tours
