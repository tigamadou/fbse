from typing import Any

import pytest
from drf_spectacular.generators import SchemaGenerator

LIGNE = ["slug", "nom", "sigle", "jeux", "ville", "departement", "type", "membres", "lien"]


@pytest.fixture(scope="module")
def composants() -> Any:
    generateur = SchemaGenerator()  # type: ignore[no-untyped-call]
    return generateur.get_schema(request=None, public=True)["components"]["schemas"]  # type: ignore[no-untyped-call]


@pytest.mark.parametrize(
    ("composant", "cles"),
    [
        (
            "AnnuaireCommunautes",
            ["base", "total", "page", "par_page", "membres", "departements", "communautes", "filtres"],
        ),
        ("LigneCommunaute", [*LIGNE, "plateformes"]),
        ("PlateformeLiee", ["service", "nom"]),
        ("FiltresCommunautes", ["jeux", "villes", "departements"]),
        (
            "FicheCommunaute",
            [*LIGNE, "image", "presentation", "langue", "creation", "lieu", "liens", "tournois", "similaires"],
        ),
        ("LienCommunaute", ["service", "nom", "precision", "controle"]),
        ("LieuCite", ["slug", "nom"]),
    ],
)
def test_champs_obligatoires(composants: Any, composant: str, cles: list[str]) -> None:
    assert sorted(composants[composant]["required"]) == sorted(cles)


@pytest.mark.parametrize(
    ("composant", "annulables"),
    [
        ("LigneCommunaute", {"ville", "departement"}),
        ("FicheCommunaute", {"ville", "departement", "image", "creation", "lieu"}),
    ],
)
def test_champs_annulables(composants: Any, composant: str, annulables: set[str]) -> None:
    proprietes = composants[composant]["properties"]

    assert {champ for champ, forme in proprietes.items() if forme.get("nullable")} == annulables


def test_le_type_est_decrit_en_ligne(composants: Any) -> None:
    assert composants["LigneCommunaute"]["properties"]["type"] == {
        "oneOf": [{"type": "string", "enum": ["joueurs", "feminine", "scolaire"]}]
    }
