"""Toutes les tailles de tableau, de 2 à 256 : la plage ne se réduit jamais."""

from collections import Counter

import pytest

from apps.matchs.moteur import Issue, MatchPrevu, PhaseJouee, Rang, Reglage, classer, generer

from .aides import DOUBLE, FORFAIT_A, FORFAIT_B, A, B, Choix, derouler, favori

FORMATS = ["simple", "double"]


def reglage(format: str, n: int) -> Reglage:
    return Reglage(format=format, manches=3, petite_finale=format == "simple" and n >= 4)


def classement(regle: Reglage, n: int, matchs: list[MatchPrevu], issues: dict[int, Issue]) -> list[Rang]:
    return classer([PhaseJouee(reglage=regle, participants=range(1, n + 1), matchs=matchs, issues=issues)])


def outsider(match: MatchPrevu, camps: tuple[int, int]) -> Issue:
    """Le moins bien classé gagne ; un match sur sept est un forfait."""
    if match.cle % 7 == 0:
        return FORFAIT_A if camps[0] < camps[1] else FORFAIT_B
    return B if camps[0] < camps[1] else A


def verifier_places(rangs: list[Rang], n: int) -> None:
    """Chacun a une place, et les places se suivent sans trou."""
    assert sorted(r.participant for r in rangs) == list(range(1, n + 1)), f"n = {n}"
    prochaine = 1
    for (de, a), effectif in sorted(Counter((r.de, r.a) for r in rangs).items()):
        assert (de, a) == (prochaine, prochaine + effectif - 1), f"n = {n}"
        prochaine = a + 1


def verifier_structure(matchs: list[MatchPrevu], n: int) -> None:
    assert [m.cle for m in matchs] == list(range(1, len(matchs) + 1)), f"n = {n}"
    cites = [(o.genre, o.valeur, m.cle) for m in matchs for o in (m.a, m.b) if o.genre in ("vainqueur", "perdant")]
    assert all(source < cle for _, source, cle in cites), f"n = {n}"  # type: ignore[operator]
    # Les deux camps du second match de grande finale viennent du premier : une citation de chaque sorte
    assert len({(genre, source) for genre, source, _ in cites}) == len(cites), f"n = {n}"

    premier_tour = [m for m in matchs if m.tableau == "gagnants" and m.tour == 1]
    exemptes = {m.a.valeur for m in premier_tour if m.b.genre == "exempt"}
    exemptes |= {m.b.valeur for m in premier_tour if m.a.genre == "exempt"}
    taille = 2 * len(premier_tour)
    assert exemptes == set(range(1, taille - n + 1)), f"n = {n}"
    blocs = 2
    while blocs <= min(n, len(premier_tour)):
        largeur = len(premier_tour) // blocs
        places = [
            i // largeur for i, m in enumerate(premier_tour) for o in (m.a, m.b) if o.valeur in range(1, blocs + 1)
        ]
        assert sorted(places) == list(range(blocs)), f"n = {n}, {blocs} premières têtes de série"
        blocs *= 2


@pytest.mark.parametrize("format", FORMATS)
def test_de_2_a_256_participants(format: str) -> None:
    for n in range(2, 257):
        regle = reglage(format, n)
        matchs = generer(list(range(1, n + 1)), regle)
        verifier_structure(matchs, n)

        _, issues = derouler(matchs, favori)
        attendus = n - 1 + regle.petite_finale if format == "simple" else 2 * n - 2
        assert len(issues) == attendus, f"n = {n}"
        rangs = classement(regle, n, matchs, issues)
        verifier_places(rangs, n)
        assert [(r.participant, r.de, r.a) for r in rangs[:2]] == [(1, 1, 1), (2, 2, 2)], f"n = {n}"

        _, issues = derouler(matchs, outsider)
        if format == "double":
            second = matchs[-1].cle in issues
            assert len(issues) == 2 * n - 2 + second, f"n = {n}"
        else:
            assert len(issues) == attendus, f"n = {n}"
        verifier_places(classement(regle, n, matchs, issues), n)


def test_le_second_match_de_grande_finale_est_compte() -> None:
    for n in range(2, 257):
        matchs = generer(list(range(1, n + 1)), reglage("double", n))

        def revanche(match: MatchPrevu, camps: tuple[int, int]) -> Issue:
            return B if match.tableau == "grande-finale" else favori(match, camps)

        _, issues = derouler(matchs, revanche)
        assert len(issues) == 2 * n - 1, f"n = {n}"


def double_sur(cles: set[int]) -> Choix:
    return lambda match, camps: DOUBLE if match.cle in cles else favori(match, camps)


@pytest.mark.parametrize("format", FORMATS)
def test_un_double_forfait_a_chaque_match_ne_bloque_rien(format: str) -> None:
    for n in range(2, 34):
        regle = reglage(format, n)
        matchs = generer(list(range(1, n + 1)), regle)
        cles = {m.cle for m in matchs}
        for doubles in [{cle} for cle in sorted(cles)] + [cles]:
            # Un match visé qui ne se joue pas (exemption, second match) reste sans issue
            resolution, issues = derouler(matchs, double_sur(doubles))
            assert resolution.finie, f"n = {n}, doubles = {doubles}"
            verifier_places(classement(regle, n, matchs, issues), n)


def test_aucun_duel_de_meme_poule_au_premier_tour() -> None:
    reglage_simple = reglage("simple", 2)
    for poules in range(2, 33):
        for par_poule in range(1, 9):
            participants = list(range(poules * par_poule))
            origines = {p: p % poules for p in participants}
            matchs = generer(participants, reglage_simple, origines)
            premier_tour = [(m.a.valeur, m.b.valeur) for m in matchs if m.tour == 1]
            places = [p for paire in premier_tour for p in paire if p is not None]
            assert sorted(places) == participants, f"{poules} poules de {par_poule} qualifiés"
            assert not any(a is not None and b is not None and origines[a] == origines[b] for a, b in premier_tour), (
                f"{poules} poules de {par_poule} qualifiés"
            )
