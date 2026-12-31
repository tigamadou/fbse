import pytest

from apps.matchs.moteur import Issue, Ligne, MatchPrevu, Reglage, annules, generer, qualifier, table

Scores = dict[tuple[int, int], tuple[int, int] | str]


def championnat(n: int, manches: int = 3) -> list[MatchPrevu]:
    return generer(list(range(1, n + 1)), Reglage(format="championnat", manches=manches))


def resultats(matchs: list[MatchPrevu], scores: Scores) -> dict[int, Issue]:
    """« (x, y): (sx, sy) » ; « x » : x perd par forfait ; « double » : les deux."""
    issues = {}
    for match in matchs:
        a, b = match.a.valeur, match.b.valeur
        assert a is not None
        assert b is not None
        for x, score in ((paire[0], scores[paire]) for paire in ((a, b), (b, a)) if paire in scores):
            if isinstance(score, str):
                forfait = "double" if score == "double" else "a" if x == a else "b"
                issues[match.cle] = Issue(a=0, b=0, forfait=forfait)
            else:
                sx, sy = score
                issues[match.cle] = Issue(a=sx, b=sy) if x == a else Issue(a=sy, b=sx)
    assert len(issues) == len(scores)
    return issues


def classe(
    n: int, scores: Scores, *, manches: int = 3, tirages: dict[int, int] | None = None, exclus: tuple[int, ...] = ()
) -> list[Ligne]:
    matchs = championnat(n, manches)
    return table(matchs, resultats(matchs, scores), 1, tirages or {}, exclus)


def rangs(lignes: list[Ligne]) -> list[tuple[int, int]]:
    return [(ligne.participant, ligne.rang) for ligne in lignes]


def test_les_points_d_abord() -> None:
    scores: Scores = {(1, 2): (2, 0), (1, 3): (2, 0), (1, 4): (2, 0), (2, 3): (2, 0), (2, 4): (2, 0), (3, 4): (2, 1)}
    lignes = classe(4, scores)
    assert rangs(lignes) == [(1, 1), (2, 2), (3, 3), (4, 4)]
    assert lignes[2] == Ligne(
        participant=3,
        rang=3,
        joues=3,
        gagnes=1,
        nuls=0,
        perdus=2,
        manches=(2, 5),
        points=3,
        aleatoire=False,
        a_departager=False,
        disqualifie=False,
    )


def test_la_confrontation_directe_passe_avant_la_difference() -> None:
    scores: Scores = {(2, 1): (2, 1), (1, 3): (2, 0), (1, 4): (2, 0), (2, 3): (2, 1), (4, 2): (2, 0), (3, 4): (2, 0)}
    assert rangs(classe(4, scores)) == [(2, 1), (1, 2), (3, 3), (4, 4)]


def test_la_difference_de_manches() -> None:
    scores: Scores = {(1, 2): (2, 0), (2, 3): (2, 1), (3, 1): (2, 1)}
    assert rangs(classe(3, scores)) == [(1, 1), (3, 2), (2, 3)]


def test_les_manches_gagnees() -> None:
    scores: Scores = {
        (1, 2): "double",
        (1, 3): (2, 0),
        (4, 1): (2, 0),
        (2, 3): (2, 1),
        (4, 2): (2, 1),
        (4, 3): (2, 0),
    }
    lignes = classe(4, scores)
    assert rangs(lignes) == [(4, 1), (2, 2), (1, 3), (3, 4)]
    assert [ligne.manches for ligne in lignes[1:3]] == [(3, 3), (2, 2)]


def test_egalite_a_trois_puis_duel_des_deux_restants() -> None:
    # Cycle : 1 et 2 ont la même différence, 3 la moins bonne ; 1 a battu 2
    scores: Scores = {(1, 2): (4, 2), (2, 3): (4, 1), (3, 1): (4, 3)}
    assert rangs(classe(3, scores, manches=7)) == [(1, 1), (2, 2), (3, 3)]


CYCLE: Scores = {(1, 2): (2, 0), (2, 3): (2, 0), (3, 1): (2, 0)}


@pytest.mark.parametrize("tirages", [{}, {3: 1}])
def test_un_cycle_parfait_attend_le_tirage_au_sort(tirages: dict[int, int]) -> None:
    lignes = classe(3, CYCLE, tirages=tirages)
    assert rangs(lignes) == [(1, 1), (2, 1), (3, 1)]
    assert all(ligne.a_departager and not ligne.aleatoire for ligne in lignes)


def test_le_tirage_au_sort_departage_et_le_dit() -> None:
    lignes = classe(3, CYCLE, tirages={3: 1, 1: 2, 2: 3})
    assert rangs(lignes) == [(3, 1), (1, 2), (2, 3)]
    assert all(ligne.aleatoire and not ligne.a_departager for ligne in lignes)


def test_le_nul_vaut_un_point() -> None:
    lignes = classe(3, {(1, 2): (1, 1), (1, 3): (2, 0), (2, 3): (1, 1)}, manches=2)
    assert [(x.participant, x.points, x.gagnes, x.nuls, x.perdus) for x in lignes] == [
        (1, 4, 1, 1, 0),
        (2, 2, 0, 2, 0),
        (3, 1, 0, 1, 1),
    ]


@pytest.mark.parametrize(("manches", "larges"), [(2, 2), (3, 2), (5, 3)])
def test_le_forfait_compte_comme_la_plus_large_victoire(manches: int, larges: int) -> None:
    lignes = classe(3, {(1, 2): "forfait", (3, 1): "forfait"}, manches=manches)
    assert [(x.participant, x.points, x.manches, x.joues) for x in lignes] == [
        (2, 3, (larges, 0), 1),
        (1, 3, (larges, larges), 2),
        (3, 0, (0, larges), 1),
    ]


def test_le_double_forfait_est_une_defaite_pour_les_deux() -> None:
    lignes = classe(3, {(1, 2): "double"})
    assert [(x.participant, x.joues, x.perdus, x.points, x.manches) for x in lignes] == [
        (1, 1, 1, 0, (0, 0)),
        (2, 1, 1, 0, (0, 0)),
        (3, 0, 0, 0, (0, 0)),
    ]


def disqualifie(joues: int) -> Scores:
    """Championnat à cinq : le 1 gagne les « joues » premiers de ses quatre matchs et perd le reste par forfait."""
    scores: Scores = {(2, 3): (2, 0), (2, 4): (2, 0), (2, 5): (2, 0), (3, 4): (2, 0), (3, 5): (2, 0), (4, 5): (2, 0)}
    for i, adversaire in enumerate((2, 3, 4, 5)):
        scores[(1, adversaire)] = (2, 0) if i < joues else "forfait"
    return scores


def test_disqualifie_avant_la_moitie_ses_resultats_sont_otes() -> None:
    matchs = championnat(5)
    issues = resultats(matchs, disqualifie(1))
    siens = {m.cle for m in matchs if 1 in (m.a.valeur, m.b.valeur)}
    assert annules(matchs, issues, (1,)) == siens
    assert len(siens) == 4
    lignes = table(matchs, issues, 1, {}, (1,))
    assert rangs(lignes) == [(2, 1), (3, 2), (4, 3), (5, 4), (1, 5)]
    assert [ligne.joues for ligne in lignes] == [3, 3, 3, 3, 0]
    assert lignes[-1].disqualifie


@pytest.mark.parametrize(("joues", "annule"), [(1, True), (2, False)])
def test_la_moitie_d_un_nombre_impair_de_matchs(joues: int, annule: bool) -> None:
    matchs = championnat(4)
    siens = [m.cle for m in matchs if 1 in (m.a.valeur, m.b.valeur)]
    assert len(siens) == 3
    issues = {cle: Issue(a=2, b=0) for cle in siens[:joues]}
    assert annules(matchs, issues, (1,)) == (set(siens) if annule else set())


def test_disqualifie_a_la_moitie_ses_resultats_restent_et_il_est_dernier() -> None:
    matchs = championnat(5)
    issues = resultats(matchs, disqualifie(2))
    assert annules(matchs, issues, (1,)) == set()
    lignes = table(matchs, issues, 1, {}, (1,))
    assert rangs(lignes) == [(2, 1), (3, 2), (4, 3), (5, 4), (1, 5)]
    assert [(x.participant, x.points, x.joues) for x in lignes] == [
        (2, 9, 4),
        (3, 6, 4),
        (4, 6, 4),
        (5, 3, 4),
        (1, 6, 4),
    ]


def test_les_disqualifies_partagent_la_derniere_place() -> None:
    lignes = classe(3, CYCLE, exclus=(1, 3))
    assert rangs(lignes) == [(2, 1), (1, 2), (3, 2)]
    assert not any(ligne.a_departager for ligne in lignes)


def ligne(participant: int, rang: int, *, a_departager: bool = False, disqualifie: bool = False) -> Ligne:
    return Ligne(
        participant=participant,
        rang=rang,
        joues=0,
        gagnes=0,
        nuls=0,
        perdus=0,
        manches=(0, 0),
        points=0,
        aleatoire=False,
        a_departager=a_departager,
        disqualifie=disqualifie,
    )


def test_les_qualifies_sont_ranges_par_rang_puis_par_poule() -> None:
    tables = [[ligne(11, 1), ligne(12, 2), ligne(13, 3)], [ligne(21, 1), ligne(22, 2), ligne(23, 3)]]
    assert qualifier(tables, 2) == ([11, 21, 12, 22], {11: 1, 21: 2, 12: 1, 22: 2})


def test_un_disqualifie_ne_se_qualifie_pas() -> None:
    tables = [[ligne(11, 1), ligne(12, 2, disqualifie=True)], [ligne(21, 1), ligne(22, 2)]]
    assert qualifier(tables, 2) == ([11, 21, 22], {11: 1, 21: 2, 22: 2})


def test_un_ex_aequo_sur_une_place_qualificative_attend_le_tirage() -> None:
    tables = [[ligne(11, 1), ligne(12, 2, a_departager=True), ligne(13, 2, a_departager=True)]]
    with pytest.raises(ValueError, match="Départage à tirer au sort"):
        qualifier(tables, 2)
    assert qualifier(tables, 1) == ([11], {11: 1})
