import pytest

from apps.matchs.moteur import Reglage, verifier_enchainement, verifier_score


def regle(format: str, manches: int = 3, **autres: object) -> Reglage:
    return Reglage(format=format, manches=manches, **autres)  # type: ignore[arg-type]


POULES = regle("poules", poules=4, qualifies=2)


@pytest.mark.parametrize(
    ("reglages", "participants"),
    [
        ([regle("simple", manches_finale=5, petite_finale=True)], 4),
        ([regle("simple", 1)], 2),
        ([regle("double", 7, manches_finale=7)], 256),
        ([regle("championnat", 2, aller_retour=True)], 20),
        ([POULES, regle("double")], 16),
        ([regle("championnat", qualifies=4), regle("simple", petite_finale=True)], 8),
        ([regle("poules", poules=8, qualifies=2), POULES, regle("simple")], 32),
        ([regle("poules", poules=32, qualifies=8), regle("double")], 256),
        ([regle("championnat", 2, qualifies=2), regle("double")], 2),
        ([regle("poules", poules=2, qualifies=1), regle("simple")], 6),  # les deux bornes basses des poules
    ],
)
def test_les_enchainements_permis_sont_acceptes(reglages: list[Reglage], participants: int) -> None:
    verifier_enchainement(reglages, participants)
    verifier_enchainement(reglages, None)


@pytest.mark.parametrize(
    ("reglages", "participants"),
    [
        pytest.param([], 8, id="aucune phase"),
        pytest.param([regle("suisse")], 8, id="format inconnu"),
        pytest.param([regle("simple"), POULES], 16, id="élimination puis poules"),
        pytest.param([POULES], 16, id="poules seules"),
        pytest.param([POULES, POULES, POULES, regle("simple")], 16, id="trois poules"),
        pytest.param([regle("simple")], 1, id="1 participant"),
        pytest.param([regle("double")], 257, id="257 participants"),
        pytest.param([regle("championnat")], 21, id="championnat à 21"),
        pytest.param([regle("championnat")], 1, id="championnat à 1"),
        pytest.param([regle("poules", poules=2, qualifies=1), regle("simple")], 5, id="poules à 2"),
        pytest.param([regle("poules", poules=2, qualifies=1), regle("simple")], 17, id="poules à 9"),
        pytest.param([regle("poules", poules=1, qualifies=2), regle("simple")], 6, id="1 poule"),
        pytest.param([regle("poules", poules=33, qualifies=1), regle("simple")], 99, id="33 poules"),
        pytest.param([regle("simple", petite_finale=True)], 3, id="petite finale à 3"),
        pytest.param([regle("simple", 2)], 8, id="BO2 en élimination"),
        pytest.param([regle("poules", 2, poules=2, qualifies=1), regle("simple")], 8, id="BO2 en poules"),
        pytest.param([regle("simple", 4)], 8, id="BO4"),
        pytest.param([regle("poules", poules=2, qualifies=0), regle("simple")], 8, id="aucun qualifié"),
        pytest.param([regle("poules", poules=2, qualifies=4), regle("simple")], 7, id="trop de qualifiés"),
        pytest.param([regle("championnat", qualifies=1), regle("simple")], 8, id="un qualifié de championnat"),
        pytest.param([regle("championnat", qualifies=9), regle("simple")], 8, id="qualifiés au-delà"),
        pytest.param([regle("championnat", qualifies=2)], 8, id="championnat seul qualifiant"),
        pytest.param([regle("championnat", poules=2)], 8, id="championnat à deux poules"),
        pytest.param([regle("simple", poules=2)], 8, id="élimination à poules"),
        pytest.param([regle("simple", qualifies=2)], 8, id="élimination qualifiante"),
        pytest.param([regle("simple", manches_finale=2)], 8, id="finale en BO2"),
        pytest.param([regle("championnat", manches_finale=5)], 8, id="finale en championnat"),
        pytest.param([regle("double", petite_finale=True)], 8, id="petite finale en double"),
        pytest.param([regle("simple", aller_retour=True)], 8, id="aller-retour en élimination"),
        pytest.param(
            [regle("poules", poules=2, qualifies=1), regle("simple", petite_finale=True)],
            8,
            id="phase suivante réduite à 2 avec petite finale",
        ),
        pytest.param(
            [regle("poules", poules=4, qualifies=1), regle("poules", poules=2, qualifies=1), regle("simple")],
            16,
            id="secondes poules à 2",
        ),
    ],
)
def test_les_refus(reglages: list[Reglage], participants: int) -> None:
    with pytest.raises(ValueError, match=r"^[A-ZÉ].+"):
        verifier_enchainement(reglages, participants)


@pytest.mark.parametrize(
    "reglages",
    [
        [regle("poules", poules=2, qualifies=9), regle("simple")],
        [regle("championnat", qualifies=1), regle("simple")],
        [regle("championnat", qualifies=21), regle("simple")],
        [regle("poules", poules=33, qualifies=1), regle("simple")],
        [regle("simple", 2)],
        [regle("poules", poules=2, qualifies=1), regle("simple", petite_finale=True)],
    ],
)
def test_les_reglages_seuls_sont_controles_sans_participants(reglages: list[Reglage]) -> None:
    with pytest.raises(ValueError, match=r"^[A-ZÉ].+"):
        verifier_enchainement(reglages, None)


SCORES = {
    1: [(1, 0), (0, 1)],
    2: [(2, 0), (1, 1), (0, 2)],
    3: [(2, 0), (2, 1), (1, 2), (0, 2)],
    5: [(3, 0), (3, 1), (3, 2), (2, 3), (1, 3), (0, 3)],
    7: [(4, 0), (4, 1), (4, 2), (4, 3), (3, 4), (2, 4), (1, 4), (0, 4)],
}


@pytest.mark.parametrize(("manches", "permis"), SCORES.items())
def test_seuls_les_scores_permis_passent(manches: int, permis: list[tuple[int, int]]) -> None:
    format = "championnat" if manches == 2 else "simple"
    for a in range(-1, manches + 1):
        for b in range(-1, manches + 1):
            if (a, b) in permis:
                verifier_score(a, b, manches, format)
            else:
                with pytest.raises(ValueError, match="Score impossible"):
                    verifier_score(a, b, manches, format)


@pytest.mark.parametrize(("manches", "format"), [(2, "simple"), (2, "poules"), (4, "simple"), (9, "double")])
def test_un_nombre_de_manches_interdit_est_refuse(manches: int, format: str) -> None:
    with pytest.raises(ValueError, match="manches"):
        verifier_score(1, 0, manches, format)
