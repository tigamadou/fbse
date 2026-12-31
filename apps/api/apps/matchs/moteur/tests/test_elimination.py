import pytest

from apps.matchs.moteur import MatchPrevu, Origine, Reglage, generer

EXEMPT = Origine("exempt", None)


def P(n: int) -> Origine:
    return Origine("participant", n)


def V(cle: int) -> Origine:
    return Origine("vainqueur", cle)


def D(cle: int) -> Origine:
    return Origine("perdant", cle)


def simple(**autres: object) -> Reglage:
    return Reglage(format="simple", manches=3, **autres)  # type: ignore[arg-type]


def double(**autres: object) -> Reglage:
    return Reglage(format="double", manches=3, **autres)  # type: ignore[arg-type]


def tetes(n: int) -> list[int]:
    return list(range(1, n + 1))


def resume(matchs: list[MatchPrevu]) -> list[tuple[int, str, int, Origine, Origine]]:
    return [(m.cle, m.tableau, m.tour, m.a, m.b) for m in matchs]


def test_maquette_a_treize() -> None:
    g, p, f = "gagnants", "perdants", "grande-finale"
    matchs = generer(tetes(13), double(manches_finale=5))
    assert resume(matchs) == [
        (1, g, 1, P(1), EXEMPT),
        (2, g, 1, P(8), P(9)),
        (3, g, 1, P(5), P(12)),
        (4, g, 1, P(4), P(13)),
        (5, g, 1, P(3), EXEMPT),
        (6, g, 1, P(6), P(11)),
        (7, g, 1, P(7), P(10)),
        (8, g, 1, P(2), EXEMPT),
        (9, g, 2, V(1), V(2)),
        (10, g, 2, V(3), V(4)),
        (11, g, 2, V(5), V(6)),
        (12, g, 2, V(7), V(8)),
        (13, g, 3, V(9), V(10)),
        (14, g, 3, V(11), V(12)),
        (15, g, 4, V(13), V(14)),
        (16, p, 1, D(1), D(2)),
        (17, p, 1, D(3), D(4)),
        (18, p, 1, D(5), D(6)),
        (19, p, 1, D(7), D(8)),
        (20, p, 2, V(16), D(12)),
        (21, p, 2, V(17), D(11)),
        (22, p, 2, V(18), D(10)),
        (23, p, 2, V(19), D(9)),
        (24, p, 3, V(20), V(21)),
        (25, p, 3, V(22), V(23)),
        (26, p, 4, V(24), D(14)),
        (27, p, 4, V(25), D(13)),
        (28, p, 5, V(26), V(27)),
        (29, p, 6, V(28), D(15)),
        (30, f, 1, V(15), V(29)),
        (31, f, 2, D(30), V(30)),
    ]
    assert [m.cle for m in matchs if m.conditionnel] == [31]
    assert {m.cle: m.manches for m in matchs if m.manches == 5} == {15: 5, 29: 5, 30: 5, 31: 5}
    assert all(m.groupe is None and m.journee is None for m in matchs)


def test_les_positions_recommencent_a_chaque_tour_de_chaque_tableau() -> None:
    matchs = generer(tetes(8), double())
    positions: dict[tuple[str, int], list[int]] = {}
    for m in matchs:
        positions.setdefault((m.tableau, m.tour), []).append(m.position)
    assert positions == {
        ("gagnants", 1): [1, 2, 3, 4],
        ("gagnants", 2): [1, 2],
        ("gagnants", 3): [1],
        ("perdants", 1): [1, 2],
        ("perdants", 2): [1, 2],
        ("perdants", 3): [1],
        ("perdants", 4): [1],
        ("grande-finale", 1): [1],
        ("grande-finale", 2): [1],
    }


def test_la_petite_finale_precede_la_finale() -> None:
    matchs = generer(tetes(8), simple(petite_finale=True, manches_finale=5))
    assert [(m.cle, m.tableau, m.tour, m.manches) for m in matchs[4:]] == [
        (5, "gagnants", 2, 3),
        (6, "gagnants", 2, 3),
        (7, "petite-finale", 1, 3),
        (8, "gagnants", 3, 5),
    ]
    assert (matchs[6].a, matchs[6].b) == (D(5), D(6))


def test_a_deux_en_double_le_perdant_revient_en_grande_finale() -> None:
    assert resume(generer([7, 9], double())) == [
        (1, "gagnants", 1, P(7), P(9)),
        (2, "grande-finale", 1, V(1), D(1)),
        (3, "grande-finale", 2, D(2), V(2)),
    ]


def test_a_deux_en_double_les_trois_matchs_sont_la_finale() -> None:
    assert [m.manches for m in generer([1, 2], double(manches_finale=5))] == [5, 5, 5]


def test_a_deux_pas_de_petite_finale() -> None:
    assert resume(generer([1, 2], simple(petite_finale=True))) == [(1, "gagnants", 1, P(1), P(2))]


@pytest.mark.parametrize("participants", [[], [4]])
def test_moins_de_deux_participants_aucun_match(participants: list[int]) -> None:
    assert generer(participants, simple()) == []


def premier_tour_de_revanche(taille: int) -> int | None:
    """Premier tour perdant où deux camps peuvent déjà s'être rencontrés dans le tableau gagnant.

    Chaque camp porte les blocs de positions des perdants descendus : (tour gagnant, début, fin) du sous-tableau dont
    ils viennent. Une revanche est possible quand un bloc d'un tour antérieur est inclus dans un bloc de l'autre camp.
    """
    blocs: dict[int, list[tuple[int, int, int]]] = {}  # par match : positions couvertes (gagnants) ou blocs (perdants)
    for match in generer(tetes(taille), double()):
        if match.tableau == "gagnants":
            largeur = 2**match.tour
            blocs[match.cle] = [(match.tour, (match.position - 1) * largeur, match.position * largeur)]
        elif match.tableau == "perdants":
            a, b = (blocs[o.valeur] for o in (match.a, match.b))  # type: ignore[index]
            if any((r > s and d <= e and f <= g) or (s > r and e <= d and g <= f) for r, d, g in a for s, e, f in b):
                return match.tour
            blocs[match.cle] = a + b
    return None


# Aucune permutation des perdants descendus ne fait mieux, à aucune taille : au tour attendu, les deux camps
# d'un match portent ensemble plus de positions que le tableau n'en a. Deux de leurs blocs se recouvrent donc,
# et ils ne sont pas du même tour (ceux-là sont disjoints) : une revanche est possible.
@pytest.mark.parametrize(("taille", "tour"), [(4, 2), (8, 3), (16, 4), (32, 5), (64, 7), (128, 8), (256, 9)])
def test_revanches(taille: int, tour: int) -> None:
    assert premier_tour_de_revanche(taille) == tour


def premier_tour(matchs: list[MatchPrevu]) -> list[tuple[int | None, int | None]]:
    return [(m.a.valeur, m.b.valeur) for m in matchs if m.tableau == "gagnants" and m.tour == 1]


def qualifies(poules: int, par_poule: int) -> tuple[list[int], dict[int, int]]:
    """Qualifiés dans l'ordre de « qualifier » ; l'identifiant vaut rang × 100 + poule."""
    participants = [rang * 100 + poule for rang in range(1, par_poule + 1) for poule in range(1, poules + 1)]
    return participants, {p: p % 100 for p in participants}


@pytest.mark.parametrize(("poules", "par_poule"), [(2, 2), (3, 2), (4, 2), (2, 4), (5, 3), (8, 4)])
def test_qualifies(poules: int, par_poule: int) -> None:
    participants, origines = qualifies(poules, par_poule)
    paires = premier_tour(generer(participants, simple(), origines))
    for a, b in paires:
        assert a is None or b is None or origines[a] != origines[b], paires
    # Les têtes de série d'un rang restent dans la plage de ce rang
    nus = premier_tour(generer(tetes(len(participants)), simple()))
    for places, joueurs in zip(nus, paires, strict=True):
        for place, joueur in zip(places, joueurs, strict=True):
            assert (place is None) == (joueur is None)
            if place is not None and joueur is not None:
                assert joueur // 100 == (place - 1) // poules + 1, paires
    assert sorted(x for paire in paires for x in paire if x is not None) == sorted(participants)


@pytest.mark.parametrize("fournis", [(1, 2), (0, 1, 2), (2, 4, 2), (6, 4, 3), (8, 3, 4)])
def test_qualifies_inegaux_aucun_duel_de_meme_poule(fournis: tuple[int, ...]) -> None:
    """« fournis » : qualifiés de chaque poule, inégaux après des disqualifications."""
    participants = [
        rang * 100 + poule
        for rang in range(1, max(fournis) + 1)
        for poule, nombre in enumerate(fournis, start=1)
        if rang <= nombre
    ]
    origines = {p: p % 100 for p in participants}
    paires = premier_tour(generer(participants, simple(), origines))
    for a, b in paires:
        assert a is None or b is None or origines[a] != origines[b], paires
    places = [p for paire in paires for p in paire if p is not None]
    assert sorted(places) == sorted(participants)
    # Les têtes de série d'un rang restent dans la plage de ce rang
    nus = premier_tour(generer(tetes(len(participants)), simple()))
    for tetes_de_serie, joueurs in zip(nus, paires, strict=True):
        for tete, joueur in zip(tetes_de_serie, joueurs, strict=True):
            if tete is not None and joueur is not None:
                assert joueur // 100 == participants[tete - 1] // 100, paires


def test_qualifies_le_premier_c_ne_joue_pas_le_second_c() -> None:
    participants, origines = qualifies(3, 2)
    paires = premier_tour(generer(participants, simple(), origines))
    assert (103, 203) not in paires
    assert paires[:1] == [(101, None)]  # ce qui convient reste en place


def test_qualifies_impossible_rendu_tel_quel() -> None:
    assert premier_tour(generer([101, 201], simple(), {101: 1, 201: 1})) == [(101, 201)]


def test_qualifies_maximum_quand_une_poule_domine() -> None:
    origines = {1: 1, 2: 2, 3: 1, 4: 1}
    paires = premier_tour(generer([1, 2, 3, 4], simple(), origines))
    assert sorted(x for paire in paires for x in paire if x is not None) == [1, 2, 3, 4]


def test_sans_origines_le_placement_est_inchange() -> None:
    participants, _ = qualifies(3, 2)
    paires = premier_tour(generer(participants, simple()))
    assert paires == [(101, None), (201, 202), (103, 203), (102, None)]
