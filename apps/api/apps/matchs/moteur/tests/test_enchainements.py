"""Les cinq enchaînements permis, joués de bout en bout."""

from collections.abc import Sequence

import pytest

from apps.matchs.moteur import Issue, MatchPrevu, Reglage, classer, verifier_enchainement

from .aides import NUL, Choix, favori, jouer, suivante


def poules(nombre: int, qualifies: int) -> Reglage:
    return Reglage(format="poules", manches=3, poules=nombre, qualifies=qualifies)


SIMPLE = Reglage(format="simple", manches=3, manches_finale=5, petite_finale=True)
DOUBLE_ELIM = Reglage(format="double", manches=3, manches_finale=5)


def avec_nuls(match: MatchPrevu, camps: tuple[int, int]) -> Issue:
    return NUL if match.cle % 5 == 0 else favori(match, camps)


@pytest.mark.parametrize(
    ("reglages", "participants", "choix"),
    [
        pytest.param([DOUBLE_ELIM], 13, favori, id="élimination"),
        pytest.param([Reglage(format="championnat", manches=2, aller_retour=True)], 6, avec_nuls, id="championnat"),
        pytest.param([poules(4, 2), SIMPLE], 18, favori, id="poules puis élimination"),
        pytest.param(
            [Reglage(format="championnat", manches=3, qualifies=8), DOUBLE_ELIM],
            20,
            favori,
            id="championnat puis élimination",
        ),
        pytest.param([poules(8, 4), poules(4, 2), SIMPLE], 64, favori, id="poules, poules, élimination"),
        pytest.param([poules(32, 8), DOUBLE_ELIM], 256, favori, id="32 poules de 8 puis double"),
    ],
)
def test_chacun_a_une_place(reglages: Sequence[Reglage], participants: int, choix: Choix) -> None:
    verifier_enchainement(reglages, participants)
    phases = [jouer(reglages[0], list(range(1, participants + 1)), choix)]
    for reglage in reglages[1:]:
        phases.append(suivante(phases[-1], reglage))
    rangs = classer(phases)
    assert sorted(r.participant for r in rangs) == list(range(1, participants + 1))
    assert (rangs[0].participant, rangs[0].de, rangs[0].a) == (1, 1, 1)
    occupees = sorted(r.de for r in rangs)
    assert all(de == 1 + sum(autre < de for autre in occupees) for de in occupees)
    assert all(r.a == r.de + occupees.count(r.de) - 1 for r in rangs)
