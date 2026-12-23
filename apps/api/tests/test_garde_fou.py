import pytest

from garde_fou import BaseInterdite, verifier_base_de_test


@pytest.mark.parametrize(("nom", "lot"), [("test_fbse", ""), ("test_fbse_2_actus", "2-actus")])
def test_accepte_la_base_de_test_du_lot(nom: str, lot: str) -> None:
    verifier_base_de_test(nom, lot)


@pytest.mark.parametrize(
    ("nom", "lot"),
    [
        ("fbse", ""),
        ("fbse_2_actus", "2-actus"),
        ("test_fbse", "2-actus"),
        ("test_fbse_3_x", "2-actus"),
        ("", ""),
    ],
)
def test_refuse_toute_autre_base(nom: str, lot: str) -> None:
    with pytest.raises(BaseInterdite):
        verifier_base_de_test(nom, lot)
