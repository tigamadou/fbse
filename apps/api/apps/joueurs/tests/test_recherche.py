import pytest

from apps.joueurs.recherche import mots, page_bornee


def test_les_mots_d_une_recherche() -> None:
    assert mots("  a  b ") == ["a", "b"]
    assert mots("\x00") == []
    assert mots("a\x00b") == ["ab"]
    assert mots("x" * 300) == ["x" * 100]


@pytest.mark.parametrize(
    ("page", "rendue"),
    [
        ("", 1),
        ("0", 1),
        ("-1", 1),
        ("abc", 1),
        ("1.5", 1),
        ("²", 1),
        ("2", 2),
        ("0002", 2),
        ("3", 3),
        ("4", 3),
        ("9" * 5000, 3),
    ],
    ids=repr,
)
def test_la_page_est_ramenee_dans_les_bornes(page: str, rendue: int) -> None:
    assert page_bornee(page, 41, 20) == rendue


def test_sans_resultat_il_reste_une_page() -> None:
    assert page_bornee("5", 0, 20) == 1
