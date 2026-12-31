from collections import Counter

import pytest

from apps.matchs.moteur import Issue, MatchPrevu, PhaseJouee, Rang, Reglage, annules, classer, generer

from .aides import DOUBLE, FORFAIT_B, A, B, Choix, derouler, favori, jouer, suivante

SIMPLE = Reglage(format="simple", manches=3)
PETITE = Reglage(format="simple", manches=3, petite_finale=True)
DOUBLE_ELIM = Reglage(format="double", manches=3)


def championnat(qualifies: int = 0) -> Reglage:
    return Reglage(format="championnat", manches=3, qualifies=qualifies)


def poules(nombre: int, qualifies: int) -> Reglage:
    return Reglage(format="poules", manches=3, poules=nombre, qualifies=qualifies)


def tetes(n: int) -> list[int]:
    return list(range(1, n + 1))


def places(rangs: list[Rang]) -> dict[int, tuple[int, int]]:
    return {rang.participant: (rang.de, rang.a) for rang in rangs}


def double_forfait(*cles: int, sinon: Choix = favori) -> Choix:
    def choix(match: MatchPrevu, camps: tuple[int, int]) -> Issue:
        return DOUBLE if match.cle in cles else sinon(match, camps)

    return choix


def test_double_a_seize() -> None:
    rangs = classer([jouer(DOUBLE_ELIM, tetes(16))])
    assert [(r.participant, r.de, r.a) for r in rangs[:4]] == [(1, 1, 1), (2, 2, 2), (3, 3, 3), (4, 4, 4)]
    assert Counter((r.de, r.a) for r in rangs[4:]) == {(5, 6): 2, (7, 8): 2, (9, 12): 4, (13, 16): 4}
    assert [(r.de, r.participant) for r in rangs] == sorted((r.de, r.participant) for r in rangs)
    assert not any(r.aleatoire for r in rangs)


def test_double_a_treize() -> None:
    rangs = classer([jouer(DOUBLE_ELIM, tetes(13))])
    assert Counter((r.de, r.a) for r in rangs) == {
        (1, 1): 1,
        (2, 2): 1,
        (3, 3): 1,
        (4, 4): 1,
        (5, 6): 2,
        (7, 8): 2,
        (9, 12): 4,
        (13, 13): 1,
    }


def test_le_second_match_de_grande_finale_decide() -> None:
    def outsider(match: MatchPrevu, camps: tuple[int, int]) -> Issue:
        return B if match.tableau == "grande-finale" else favori(match, camps)

    phase = jouer(DOUBLE_ELIM, tetes(4), outsider)
    assert len(phase.issues) == 7
    assert places(classer([phase]))[2] == (1, 1)


def test_simple_a_huit() -> None:
    rangs = places(classer([jouer(SIMPLE, tetes(8))]))
    assert rangs == {1: (1, 1), 2: (2, 2), 3: (3, 4), 4: (3, 4), 5: (5, 8), 6: (5, 8), 7: (5, 8), 8: (5, 8)}
    avec = places(classer([jouer(PETITE, tetes(8))]))
    assert avec == rangs | {3: (3, 3), 4: (4, 4)}


@pytest.mark.parametrize(
    ("reglage", "n", "cles"),
    [(SIMPLE, 2, (1,)), (DOUBLE_ELIM, 2, (1,)), (DOUBLE_ELIM, 2, (2,))],
)
def test_double_forfait_en_finale_a_deux(reglage: Reglage, n: int, cles: tuple[int, ...]) -> None:
    assert places(classer([jouer(reglage, tetes(n), double_forfait(*cles))])) == {1: (1, 2), 2: (1, 2)}


@pytest.mark.parametrize(("reglage", "cle"), [(SIMPLE, 3), (DOUBLE_ELIM, 6)])
def test_double_forfait_en_finale_pas_de_champion(reglage: Reglage, cle: int) -> None:
    rangs = places(classer([jouer(reglage, tetes(4), double_forfait(cle))]))
    assert rangs[1] == rangs[2] == (1, 2)


def test_double_forfait_au_second_match_de_grande_finale() -> None:
    def choix(match: MatchPrevu, camps: tuple[int, int]) -> Issue:
        return {6: B, 7: DOUBLE}.get(match.cle) or favori(match, camps)

    rangs = places(classer([jouer(DOUBLE_ELIM, tetes(4), choix)]))
    assert rangs == {1: (1, 2), 2: (1, 2), 3: (3, 3), 4: (4, 4)}


def test_double_forfait_en_finale_des_gagnants_champion_sans_jouer() -> None:
    rangs = places(classer([jouer(DOUBLE_ELIM, tetes(4), double_forfait(3))]))
    assert rangs == {3: (1, 1), 1: (2, 3), 2: (2, 3), 4: (4, 4)}


def test_double_forfait_au_premier_tour_gagnant_sort_avec_le_premier_tour_perdant() -> None:
    rangs = places(classer([jouer(DOUBLE_ELIM, tetes(4), double_forfait(1))]))
    assert rangs == {2: (1, 1), 3: (2, 2), 1: (3, 4), 4: (3, 4)}


def test_double_forfait_en_finale_des_gagnants_au_tour_trois() -> None:
    # M7 : ses deux camps sortent avec le tour perdant 4, qu’ils auraient rejoint
    rangs = places(classer([jouer(DOUBLE_ELIM, tetes(8), double_forfait(7))]))
    assert rangs == {3: (1, 1), 1: (2, 3), 2: (2, 3), 4: (4, 4), 5: (5, 6), 6: (5, 6), 7: (7, 8), 8: (7, 8)}


def test_double_forfait_en_demi_finale_aucun_rang_vide() -> None:
    rangs = places(classer([jouer(SIMPLE, tetes(4), double_forfait(1))]))
    assert rangs == {2: (1, 1), 1: (2, 4), 3: (2, 4), 4: (2, 4)}
    avec = places(classer([jouer(PETITE, tetes(4), double_forfait(1))]))
    assert avec == {2: (1, 1), 3: (2, 2), 1: (3, 4), 4: (3, 4)}


@pytest.mark.parametrize("reglage", [SIMPLE, PETITE])
def test_finale_sans_personne_les_quatre_se_partagent_la_tete(reglage: Reglage) -> None:
    rangs = places(classer([jouer(reglage, tetes(4), double_forfait(1, 2))]))
    assert rangs == dict.fromkeys(tetes(4), (1, 4))


def test_double_forfait_en_petite_finale() -> None:
    rangs = places(classer([jouer(PETITE, tetes(4), double_forfait(3))]))
    assert rangs == {1: (1, 1), 2: (2, 2), 3: (3, 4), 4: (3, 4)}


def test_championnat() -> None:
    assert places(classer([jouer(championnat(), tetes(4))])) == {1: (1, 1), 2: (2, 2), 3: (3, 3), 4: (4, 4)}


@pytest.mark.parametrize(
    ("tirages", "attendu", "aleatoire"),
    [
        ({}, {1: (1, 3), 2: (1, 3), 3: (1, 3)}, False),
        ({1: {3: 1, 1: 2, 2: 3}}, {3: (1, 1), 1: (2, 2), 2: (3, 3)}, True),
    ],
)
def test_un_cycle_partage_la_place_ou_se_tire_au_sort(
    tirages: dict[int, dict[int, int]], attendu: dict[int, tuple[int, int]], aleatoire: bool
) -> None:
    def cycle(_: MatchPrevu, camps: tuple[int, int]) -> Issue:
        a, b = camps
        return A if (b - a) % 3 == 1 else B

    rangs = classer([jouer(championnat(), tetes(3), cycle, tirages=tirages)])
    assert places(rangs) == attendu
    assert all(r.aleatoire is aleatoire for r in rangs)


def test_poules_puis_simple() -> None:
    premiere = jouer(poules(2, 2), tetes(8))
    rangs = places(classer([premiere, suivante(premiere, SIMPLE)]))
    assert rangs == {1: (1, 1), 2: (2, 2), 3: (3, 4), 4: (3, 4), 5: (5, 6), 6: (5, 6), 7: (7, 8), 8: (7, 8)}


def test_championnat_puis_double() -> None:
    premiere = jouer(championnat(4), tetes(6))
    rangs = places(classer([premiere, suivante(premiere, DOUBLE_ELIM)]))
    assert rangs == {1: (1, 1), 2: (2, 2), 3: (3, 3), 4: (4, 4), 5: (5, 5), 6: (6, 6)}


def test_trois_etages_de_places() -> None:
    premiere = jouer(poules(4, 2), tetes(12))
    deuxieme = suivante(premiere, poules(2, 2))
    rangs = classer([premiere, deuxieme, suivante(deuxieme, DOUBLE_ELIM)])
    assert [(r.de, r.a) for r in rangs] == [(1, 1), (2, 2), (3, 3), (4, 4)] + [(5, 6)] * 2 + [(7, 8)] * 2 + [
        (9, 12)
    ] * 4
    assert {r.participant for r in rangs[8:]} == {9, 10, 11, 12}


def test_les_disqualifies_ferment_leur_phase_ensemble() -> None:
    premiere = jouer(poules(2, 1), tetes(8), disqualifies=(1, 2))
    rangs = places(classer([premiere, suivante(premiere, SIMPLE)]))
    assert rangs == {3: (1, 1), 4: (2, 2), 5: (3, 4), 6: (3, 4), 7: (5, 6), 8: (5, 6), 1: (7, 8), 2: (7, 8)}


def test_une_phase_sans_match_place_ses_participants() -> None:
    premiere = jouer(championnat(2), tetes(3), disqualifies=(2, 3))
    finale = suivante(premiere, SIMPLE)
    assert finale.matchs == []
    assert places(classer([premiere, finale])) == {1: (1, 1), 2: (2, 3), 3: (2, 3)}


@pytest.mark.parametrize("reglage", [SIMPLE, championnat()])
def test_une_phase_inachevee_est_refusee(reglage: Reglage) -> None:
    matchs = generer(tetes(4), reglage)
    phase = PhaseJouee(reglage=reglage, participants=tetes(4), matchs=matchs, issues={1: A})
    with pytest.raises(ValueError, match="pas terminée"):
        classer([phase])


def test_les_matchs_annules_d_un_disqualifie_ne_retiennent_pas_le_classement() -> None:
    matchs = generer(tetes(5), championnat())
    issues = derouler(matchs, favori)[1]
    siens = [m.cle for m in matchs if 1 in (m.a.valeur, m.b.valeur)]
    for cle in siens[1:]:
        del issues[cle]
    phase = PhaseJouee(reglage=championnat(), participants=tetes(5), matchs=matchs, issues=issues, disqualifies=(1,))
    assert places(classer([phase])) == {2: (1, 1), 3: (2, 2), 4: (3, 3), 5: (4, 4), 1: (5, 5)}


def test_une_disqualification_en_elimination_n_annule_rien() -> None:
    def forfait_du_4(match: MatchPrevu, camps: tuple[int, int]) -> Issue:
        return FORFAIT_B if camps == (1, 4) else favori(match, camps)

    phase = jouer(SIMPLE, tetes(4), forfait_du_4, disqualifies=(4,))
    assert annules(phase.matchs, phase.issues, phase.disqualifies) == set()
    assert places(classer([phase])) == {1: (1, 1), 2: (2, 2), 3: (3, 4), 4: (3, 4)}
