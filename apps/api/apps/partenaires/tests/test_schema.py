from typing import Any

import pytest
from drf_spectacular.generators import SchemaGenerator

NIVEAUX = ["institutions", "federations", "officiels", "locaux"]


@pytest.fixture(scope="module")
def composants() -> Any:
    generateur = SchemaGenerator()  # type: ignore[no-untyped-call]
    return generateur.get_schema(request=None, public=True)["components"]["schemas"]  # type: ignore[no-untyped-call]


@pytest.mark.parametrize(
    ("composant", "champs"),
    [
        ("Partenaire", ["nom", "description", "langue", "lien", "image"]),
        ("NiveauPartenaires", ["cle", "partenaires"]),
        ("Partenaires", ["niveaux"]),
    ],
)
def test_champs_des_partenaires(composants: Any, composant: str, champs: list[str]) -> None:
    assert sorted(composants[composant]["required"]) == sorted(champs)


def test_la_cle_du_niveau_est_l_un_des_quatre_niveaux(composants: Any) -> None:
    choix = composants["NiveauPartenaires"]["properties"]["cle"]["oneOf"]

    assert [valeur for un in choix for valeur in un["enum"]] == NIVEAUX
    # Une énumération nommée d'après « cle » se heurterait aux champs « cle » des autres pages
    assert "CleEnum" not in composants


def test_le_logo_est_annulable(composants: Any) -> None:
    assert composants["Partenaire"]["properties"]["image"]["nullable"] is True
