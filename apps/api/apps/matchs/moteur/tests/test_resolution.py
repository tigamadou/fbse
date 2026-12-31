import pytest

from apps.matchs.moteur import Issue, MatchPrevu, Origine, Reglage, Resolution, dependants, generer, resoudre

from .aides import DOUBLE, FORFAIT_A, FORFAIT_B, A, B, derouler

EXEMPT = Origine("exempt", None)


def P(n: int) -> Origine:
    return Origine("participant", n)


def tableau(n: int, format: str = "double", **autres: object) -> list[MatchPrevu]:
    reglage = Reglage(format=format, manches=3, **autres)  # type: ignore[arg-type]
    return generer(list(range(1, n + 1)), reglage)


def jusqu_a(matchs: list[MatchPrevu], avant: int, issues: dict[int, Issue] | None = None) -> dict[int, Issue]:
    """Le camp « a » gagne tous les matchs jouables de clé inférieure à « avant »."""
    issues = dict(issues or {})
    while restants := [cle for cle in resoudre(matchs, issues).jouables if cle < avant]:
        issues.update(dict.fromkeys(restants, A))
    return issues


def camps(resolution: Resolution, cle: int) -> tuple[Origine, Origine]:
    return resolution.camps[cle]


def test_a_treize_sans_issue() -> None:
    matchs = tableau(13)
    resolution = resoudre(matchs, {})
    assert resolution.exemptes == {1, 5, 8, 16, 18, 19}
    assert resolution.jouables == {2, 3, 4, 6, 7}
    assert resolution.sans_objet == {31}
    assert not resolution.finie
    assert camps(resolution, 9) == (P(1), Origine("vainqueur", 2))
    assert camps(resolution, 16) == (EXEMPT, Origine("perdant", 2))
    assert camps(resolution, 31) == (Origine("perdant", 30), Origine("vainqueur", 30))


@pytest.mark.parametrize(
    ("issue", "vainqueur", "perdant"),
    [(A, 8, 9), (B, 9, 8), (FORFAIT_A, 9, 8), (Issue(a=2, b=1), 8, 9)],
)
def test_le_vainqueur_avance_et_le_perdant_descend(issue: Issue, vainqueur: int, perdant: int) -> None:
    resolution = resoudre(tableau(13), {2: issue})
    assert camps(resolution, 9) == (P(1), P(vainqueur))
    # Seul de son match, le perdant de M2 passe M16 sans jouer
    assert camps(resolution, 16) == (EXEMPT, P(perdant))
    assert camps(resolution, 20) == (P(perdant), Origine("perdant", 12))


def test_le_perdant_va_au_bon_match_perdant() -> None:
    matchs = tableau(8)
    resolution = resoudre(matchs, jusqu_a(matchs, 7))
    # M1 1-8, M2 4-5, M3 3-6, M4 2-7 ; M5, M6 au tour 2 ; les perdants de M5 et M6 se croisent
    assert camps(resolution, 8) == (P(8), P(5))
    assert camps(resolution, 9) == (P(6), P(7))
    assert camps(resolution, 10) == (Origine("vainqueur", 8), P(2))
    assert camps(resolution, 11) == (Origine("vainqueur", 9), P(4))


def test_double_forfait_au_premier_tour() -> None:
    resolution = resoudre(tableau(8), {1: DOUBLE, 2: A})
    assert camps(resolution, 5) == (EXEMPT, P(4))
    assert camps(resolution, 8) == (EXEMPT, P(5))
    assert camps(resolution, 7) == (P(4), Origine("vainqueur", 6))
    assert {5, 8} <= resolution.exemptes


def test_double_forfait_au_tableau_gagnant_exempte_la_place_perdante() -> None:
    matchs = tableau(8)
    resolution = resoudre(matchs, jusqu_a(matchs, 5) | {5: DOUBLE})
    assert camps(resolution, 7)[0] == EXEMPT
    assert camps(resolution, 11)[1] == EXEMPT


def test_double_forfait_en_finale_des_gagnants() -> None:
    matchs = tableau(4)  # M1, M2 ; M3 finale gagnants ; M4, M5 perdants ; M6, M7 grande finale
    resolution, issues = derouler(matchs, lambda m, _: DOUBLE if m.cle == 3 else A)
    assert camps(resolution, 6) == (EXEMPT, P(4))
    assert set(issues) == {1, 2, 3, 4}
    assert {5, 6} <= resolution.exemptes
    assert camps(resolution, 5) == (P(4), EXEMPT)
    assert {6, 7} <= resolution.exemptes
    assert 7 in resolution.sans_objet
    assert resolution.finie


def test_double_forfait_en_finale_des_perdants() -> None:
    matchs = tableau(4)
    resolution, issues = derouler(matchs, lambda m, _: DOUBLE if m.cle == 5 else A)
    assert camps(resolution, 6) == (P(1), EXEMPT)
    assert 6 not in issues
    assert resolution.finie


def test_double_forfait_aux_deux_demi_finales() -> None:
    matchs = tableau(4, "simple", petite_finale=True)
    resolution, issues = derouler(matchs, lambda *_: DOUBLE)
    assert set(issues) == {1, 2}
    assert camps(resolution, 3) == camps(resolution, 4) == (EXEMPT, EXEMPT)
    assert resolution.finie


@pytest.mark.parametrize("format", ["simple", "double"])
def test_double_forfait_en_finale(format: str) -> None:
    matchs = tableau(2, format)
    resolution, _ = derouler(matchs, lambda *_: DOUBLE)
    assert resolution.finie


def test_double_forfait_au_premier_match_de_grande_finale() -> None:
    resolution, issues = derouler(tableau(4), lambda m, _: DOUBLE if m.cle == 6 else A)
    assert 7 not in issues
    assert camps(resolution, 7) == (EXEMPT, EXEMPT)
    assert 7 in resolution.sans_objet
    assert resolution.finie


def test_double_forfait_au_second_match_de_grande_finale() -> None:
    choix = {6: B, 7: DOUBLE}
    resolution, issues = derouler(tableau(4), lambda m, _: choix.get(m.cle, A))
    assert issues[7] == DOUBLE
    assert resolution.finie


def test_deux_doubles_forfaits_voisins_font_avancer_l_adversaire_suivant() -> None:
    matchs = tableau(8, "simple")
    resolution = resoudre(matchs, {1: DOUBLE, 2: DOUBLE, 3: A, 4: A})
    assert camps(resolution, 5) == (EXEMPT, EXEMPT)
    assert camps(resolution, 7) == (EXEMPT, Origine("vainqueur", 6))
    resolution = resoudre(matchs, {1: DOUBLE, 2: DOUBLE, 3: A, 4: A, 6: B})
    assert camps(resolution, 7) == (EXEMPT, P(2))
    assert resolution.finie


@pytest.mark.parametrize("issue", [A, FORFAIT_B])
def test_pas_de_second_match_si_le_camp_a_gagne(issue: Issue) -> None:
    resolution, issues = derouler(tableau(4), lambda m, _: issue if m.cle == 6 else A)
    assert 7 not in issues
    assert resolution.sans_objet == {7}
    assert resolution.finie


@pytest.mark.parametrize("issue", [B, FORFAIT_A])
def test_second_match_si_le_camp_b_gagne(issue: Issue) -> None:
    matchs = tableau(4)
    issues = jusqu_a(matchs, 6) | {6: issue}
    resolution = resoudre(matchs, issues)
    assert resolution.jouables == {7}
    assert resolution.sans_objet == frozenset()
    assert not resolution.finie
    assert camps(resolution, 7) == (P(1), P(4))
    assert resoudre(matchs, issues | {7: B}).finie


@pytest.mark.parametrize("cle", [1, 9, 31, 99])
def test_une_issue_sur_un_match_non_jouable_est_refusee(cle: int) -> None:
    with pytest.raises(ValueError, match="ne peut pas se jouer"):
        resoudre(tableau(13), {cle: A})


def test_l_ordre_des_matchs_recus_est_indifferent() -> None:
    matchs = tableau(13)
    assert resoudre(matchs[::-1], {2: A}) == resoudre(matchs, {2: A})


def test_dependants() -> None:
    a_treize = tableau(13)
    assert dependants(a_treize, 2) == [9, 13, 15, 16, 20, 23, 24, 25, 26, 27, 28, 29, 30, 31]
    assert dependants(a_treize, 30) == [31]
    assert dependants(tableau(8, "simple"), 7) == []


@pytest.mark.parametrize("format", ["simple", "double"])
def test_une_egalite_est_refusee_en_elimination(format: str) -> None:
    with pytest.raises(ValueError, match="sans vainqueur"):
        resoudre(tableau(2, format), {1: Issue(a=1, b=1)})


@pytest.mark.parametrize("format", ["simple", "championnat"])
def test_un_forfait_inconnu_est_refuse(format: str) -> None:
    with pytest.raises(ValueError, match="Forfait inconnu"):
        resoudre(tableau(4, format), {1: Issue(a=2, b=0, forfait="c")})


def test_un_nul_reste_permis_en_championnat() -> None:
    assert 1 not in resoudre(tableau(4, "championnat"), {1: Issue(a=1, b=1)}).jouables
