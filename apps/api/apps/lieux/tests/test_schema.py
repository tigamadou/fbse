from typing import Any

import pytest
from drf_spectacular.generators import SchemaGenerator

LIGNE = ["slug", "nom", "ville", "departement", "capacite", "postes"]
FICHE = [
    *LIGNE,
    "adresse",
    "latitude",
    "longitude",
    "homologue",
    "detail_postes",
    "equipements",
    "precision_equipements",
    "connexion",
    "accessibilite",
    "horaires",
    "langue",
    "photos",
    "responsable",
    "accueille_tournois",
    "tournois",
    "lien",
]


@pytest.fixture(scope="module")
def composants() -> Any:
    generateur = SchemaGenerator()  # type: ignore[no-untyped-call]
    return generateur.get_schema(request=None, public=True)["components"]["schemas"]  # type: ignore[no-untyped-call]


@pytest.mark.parametrize(
    ("composant", "cles"),
    [
        ("AnnuaireLieux", ["base", "total", "page", "par_page", "departements", "lieux", "filtres"]),
        ("LigneLieu", [*LIGNE, "tournois", "photo"]),
        ("PhotoDeLieu", ["image", "description", "langue"]),
        ("FiltresLieux", ["departements", "villes", "equipements"]),
        ("FicheLieu", FICHE),
        ("ResponsableLieu", ["nom", "telephone", "courriel"]),
        ("Rattaches", ["nombre", "a_venir", "passes"]),
    ],
)
def test_champs_obligatoires(composants: Any, composant: str, cles: list[str]) -> None:
    assert sorted(composants[composant]["required"]) == sorted(cles)


@pytest.mark.parametrize(
    ("composant", "annulables"),
    [
        ("LigneLieu", {"capacite", "postes", "photo"}),
        ("FicheLieu", {"capacite", "postes", "latitude", "longitude", "responsable"}),
    ],
)
def test_champs_annulables(composants: Any, composant: str, annulables: set[str]) -> None:
    proprietes = composants[composant]["properties"]

    assert {champ for champ, forme in proprietes.items() if forme.get("nullable")} == annulables
