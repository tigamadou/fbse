from typing import Any

import pytest
from drf_spectacular.generators import SchemaGenerator

FAMILLES = [
    "statuts",
    "reglement-interieur",
    "reglement-sportif",
    "reglement-disciplinaire",
    "politiques",
    "assemblees",
]
DOCUMENT = [
    "famille",
    "titre",
    "langue",
    "version",
    "adopte_le",
    "format",
    "taille",
    "langue_fichier",
    "adresse",
]


@pytest.fixture(scope="module")
def composants() -> Any:
    generateur = SchemaGenerator()  # type: ignore[no-untyped-call]
    return generateur.get_schema(request=None, public=True)["components"]["schemas"]  # type: ignore[no-untyped-call]


def test_champs_requis(composants: Any) -> None:
    assert sorted(composants["Textes"]["required"]) == ["documents", "familles", "total"]
    assert sorted(composants["TotalFamille"]["required"]) == ["cle", "total"]
    assert sorted(composants["TexteOfficiel"]["required"]) == sorted(DOCUMENT)


@pytest.mark.parametrize(
    ("composant", "champ", "valeurs"),
    [
        ("TexteOfficiel", "famille", FAMILLES),
        ("TotalFamille", "cle", FAMILLES),
        ("TexteOfficiel", "format", ["PDF", "XLSX"]),
        ("TexteOfficiel", "langue_fichier", ["fr", "en"]),
    ],
)
def test_enumerations_en_ligne(composants: Any, composant: str, champ: str, valeurs: list[str]) -> None:
    # Sous « anyOf » : aucun composant d'énumération nommé, donc aucune collision avec une autre app
    assert composants[composant]["properties"][champ]["anyOf"] == [{"type": "string", "enum": valeurs}]
