"""Déroule des phases : une issue à tous les matchs jouables, par vagues."""

from collections.abc import Callable, Collection, Mapping, Sequence

from apps.matchs.moteur import (
    Issue,
    MatchPrevu,
    PhaseJouee,
    Reglage,
    Resolution,
    annules,
    generer,
    qualifier,
    resoudre,
    table,
)

Choix = Callable[[MatchPrevu, tuple[int, int]], Issue]

A = Issue(a=2, b=0)
B = Issue(a=0, b=2)
NUL = Issue(a=1, b=1)
FORFAIT_A = Issue(a=0, b=2, forfait="a")
FORFAIT_B = Issue(a=2, b=0, forfait="b")
DOUBLE = Issue(a=0, b=0, forfait="double")


def favori(_: MatchPrevu, camps: tuple[int, int]) -> Issue:
    """La meilleure tête de série (le plus petit numéro) gagne."""
    return A if camps[0] < camps[1] else B


def derouler(
    matchs: Sequence[MatchPrevu], choix: Choix, issues: Mapping[int, Issue] | None = None
) -> tuple[Resolution, dict[int, Issue]]:
    issues = dict(issues or {})
    par_cle = {match.cle: match for match in matchs}
    resolution = resoudre(matchs, issues)
    while resolution.jouables:
        for cle in sorted(resolution.jouables):
            a, b = resolution.camps[cle]
            issues[cle] = choix(par_cle[cle], (a.valeur, b.valeur))  # type: ignore[arg-type]
        resolution = resoudre(matchs, issues)
    return resolution, issues


def jouer(
    reglage: Reglage,
    participants: Sequence[int],
    choix: Choix = favori,
    *,
    origines: Mapping[int, int] | None = None,
    tirages: Mapping[int, Mapping[int, int]] | None = None,
    disqualifies: Collection[int] = (),
) -> PhaseJouee:
    """Joue une phase entière ; les matchs annulés d'un disqualifié n'ont pas d'issue."""
    matchs = generer(participants, reglage, origines)
    _, issues = derouler(matchs, choix)
    for cle in annules(matchs, issues, disqualifies):
        del issues[cle]
    return PhaseJouee(
        reglage=reglage,
        participants=participants,
        matchs=matchs,
        issues=issues,
        tirages=tirages or {},
        disqualifies=disqualifies,
    )


def suivante(phase: PhaseJouee, reglage: Reglage, choix: Choix = favori) -> PhaseJouee:
    groupes = sorted({match.groupe for match in phase.matchs if match.groupe is not None})
    tables = [table(phase.matchs, phase.issues, g, phase.tirages.get(g, {}), phase.disqualifies) for g in groupes]
    participants, origines = qualifier(tables, phase.reglage.qualifies)
    return jouer(reglage, participants, choix, origines=origines)
