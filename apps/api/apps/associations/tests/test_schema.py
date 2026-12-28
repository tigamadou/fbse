from typing import Any

import pytest
from drf_spectacular.generators import SchemaGenerator

CARTE = ["slug", "nom", "sigle", "logo", "ville", "departement"]


@pytest.fixture(scope="module")
def composants() -> Any:
    generateur = SchemaGenerator()  # type: ignore[no-untyped-call]
    return generateur.get_schema(request=None, public=True)["components"]["schemas"]  # type: ignore[no-untyped-call]


@pytest.mark.parametrize(
    ("composant", "cles"),
    [
        ("AnnuaireAssociations", ["base", "total", "page", "par_page", "departements", "associations", "filtres"]),
        ("LigneAssociation", [*CARTE, "teams"]),
        ("FiltresAssociations", ["departements", "villes", "jeux"]),
        ("FicheAssociation", [*CARTE, "presentation", "langue", "telephone", "courriel", "site", "teams"]),
        ("TeamDuClub", ["slug", "nom", "tag", "logo", "ville", "membres", "jeux"]),
    ],
)
def test_champs_obligatoires(composants: Any, composant: str, cles: list[str]) -> None:
    assert sorted(composants[composant]["required"]) == sorted(cles)


@pytest.mark.parametrize("composant", ["LigneAssociation", "FicheAssociation", "TeamDuClub"])
def test_seul_le_logo_est_annulable(composants: Any, composant: str) -> None:
    proprietes = composants[composant]["properties"]

    assert {champ for champ, forme in proprietes.items() if forme.get("nullable")} == {"logo"}
