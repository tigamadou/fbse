from collections import Counter

import pytest

from apps.matchs.moteur import MatchPrevu, Reglage, dependants, generer


def championnat(n: int, *, manches: int = 3, aller_retour: bool = False) -> list[MatchPrevu]:
    reglage = Reglage(format="championnat", manches=manches, aller_retour=aller_retour)
    return generer(list(range(1, n + 1)), reglage)


def paire(match: MatchPrevu) -> tuple[int, int]:
    assert match.a.genre == match.b.genre == "participant"
    return match.a.valeur, match.b.valeur  # type: ignore[return-value]


@pytest.mark.parametrize("n", range(3, 21))
def test_chacun_rencontre_tous_les_autres_une_fois_par_tour(n: int) -> None:
    matchs = championnat(n)
    assert Counter(frozenset(paire(m)) for m in matchs) == {
        frozenset((i, j)): 1 for i in range(1, n + 1) for j in range(i + 1, n + 1)
    }
    par_tour = Counter((m.tour, p) for m in matchs for p in paire(m))
    assert set(par_tour.values()) == {1}
    assert max(m.tour for m in matchs) == (n - 1 if n % 2 == 0 else n)


@pytest.mark.parametrize("n", range(3, 21))
def test_le_retour_reprend_les_paires_en_inversant_les_cotes(n: int) -> None:
    aller, tout = championnat(n), championnat(n, aller_retour=True)
    assert tout[: len(aller)] == aller
    assert [paire(m) for m in tout[len(aller) :]] == [paire(m)[::-1] for m in aller]
    par_tour = Counter((m.tour, p) for m in tout for p in paire(m))
    assert set(par_tour.values()) == {1}


def test_un_championnat_se_joue_en_journees() -> None:
    matchs = championnat(6, manches=2, aller_retour=True)
    assert sorted({m.journee for m in matchs}) == list(range(1, 11))  # type: ignore[type-var]
    assert all(m.journee == m.tour and m.groupe == 1 and m.tableau == "poule" for m in matchs)
    assert all(m.manches == 2 and not m.conditionnel for m in matchs)
    assert [m.cle for m in matchs] == list(range(1, 31))
    assert [(m.tour, m.position) for m in matchs[:4]] == [(1, 1), (1, 2), (1, 3), (2, 1)]
    assert dependants(matchs, 1) == []


def test_la_repartition_en_serpent() -> None:
    reglage = Reglage(format="poules", manches=1, poules=4, qualifies=1)
    matchs = generer(list(range(1, 15)), reglage)
    groupes: dict[int, set[int]] = {}
    for m in matchs:
        groupes.setdefault(m.groupe, set()).update(paire(m))  # type: ignore[arg-type]
    assert groupes == {1: {1, 8, 9}, 2: {2, 7, 10}, 3: {3, 6, 11, 14}, 4: {4, 5, 12, 13}}
    assert all(m.journee is None and m.tableau == "poule" for m in matchs)
    assert [m.cle for m in matchs] == list(range(1, len(matchs) + 1))
    ordre = [(m.tour, m.groupe, m.position) for m in matchs]
    assert ordre == sorted(ordre)
