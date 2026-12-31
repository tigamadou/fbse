"""Déroule une phase : une issue à tous les matchs jouables, par vagues."""

from collections.abc import Callable, Sequence

from apps.matchs.moteur import Issue, MatchPrevu, Resolution, resoudre

Choix = Callable[[MatchPrevu], Issue]

A = Issue(a=2, b=0)
B = Issue(a=0, b=2)
FORFAIT_A = Issue(a=0, b=2, forfait="a")
FORFAIT_B = Issue(a=2, b=0, forfait="b")
DOUBLE = Issue(a=0, b=0, forfait="double")


def derouler(
    matchs: Sequence[MatchPrevu], choix: Choix, issues: dict[int, Issue] | None = None
) -> tuple[Resolution, dict[int, Issue]]:
    issues = dict(issues or {})
    par_cle = {match.cle: match for match in matchs}
    resolution = resoudre(matchs, issues)
    while resolution.jouables:
        for cle in sorted(resolution.jouables):
            issues[cle] = choix(par_cle[cle])
        resolution = resoudre(matchs, issues)
    return resolution, issues
