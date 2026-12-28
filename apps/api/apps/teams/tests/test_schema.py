from typing import Any

import pytest
from drf_spectacular.generators import SchemaGenerator

ROLE_TENU = ["role", "capitaine", "jeu"]
FICHE = [
    "slug",
    "nom",
    "tag",
    "logo",
    "ville",
    "departement",
    "jeux",
    "creation",
    "club",
    "membres",
    "non_affiches",
    "effectif",
    "passages",
    "absents_historique",
    "lien",
    "tournois",
]


@pytest.fixture(scope="module")
def composants() -> Any:
    generateur = SchemaGenerator()  # type: ignore[no-untyped-call]
    return generateur.get_schema(request=None, public=True)["components"]["schemas"]  # type: ignore[no-untyped-call]


@pytest.mark.parametrize(
    ("composant", "cles"),
    [
        ("JoueurCite", ["slug", "pseudo", "nom", "image"]),
        ("ClubCite", ["slug", "nom", "sigle"]),
        ("RoleTenu", ROLE_TENU),
        ("MembreEffectif", ["joueur", "roles", "depuis"]),
        ("PassageTeam", [*ROLE_TENU, "entree", "sortie", "joueur"]),
        ("FicheTeam", FICHE),
        (
            "LigneTeam",
            ["slug", "nom", "tag", "logo", "ville", "departement", "jeux", "membres", "creation", "tournois"],
        ),
        ("FiltresTeams", ["jeux", "villes", "departements"]),
        ("AnnuaireTeams", ["base", "total", "page", "par_page", "teams", "filtres"]),
    ],
)
def test_champs_obligatoires(composants: Any, composant: str, cles: list[str]) -> None:
    assert sorted(composants[composant]["required"]) == sorted(cles)


@pytest.mark.parametrize(
    ("composant", "champ"),
    [
        ("JoueurCite", "nom"),
        ("JoueurCite", "image"),
        ("RoleTenu", "jeu"),
        ("PassageTeam", "jeu"),
        ("PassageTeam", "sortie"),
        ("FicheTeam", "logo"),
        ("FicheTeam", "creation"),
        ("FicheTeam", "club"),
        ("LigneTeam", "logo"),
        ("LigneTeam", "creation"),
    ],
)
def test_champs_annulables(composants: Any, composant: str, champ: str) -> None:
    assert composants[composant]["properties"][champ]["nullable"] is True


def test_le_departement_d_une_team_n_est_pas_annulable(composants: Any) -> None:
    assert "nullable" not in composants["FicheTeam"]["properties"]["departement"]


@pytest.mark.parametrize("composant", ["RoleTenu", "PassageTeam"])
def test_le_role_est_decrit_en_ligne(composants: Any, composant: str) -> None:
    assert composants[composant]["properties"]["role"] == {
        "oneOf": [{"type": "string", "enum": ["joueur", "manager", "entraineur"]}]
    }


def test_la_page_des_tournois_joues_est_decrite() -> None:
    generateur = SchemaGenerator()  # type: ignore[no-untyped-call]
    chemins = generateur.get_schema(request=None, public=True)["paths"]  # type: ignore[no-untyped-call]
    operation = chemins["/api/v1/teams/{slug}/tournois"]["get"]

    assert operation["operationId"] == "lister_tournois_team"
    assert sorted(p["name"] for p in operation["parameters"]) == ["langue", "page", "slug"]
    schemas = {
        code: reponse["content"]["application/json"]["schema"]["$ref"].rsplit("/", 1)[1]
        for code, reponse in operation["responses"].items()
    }
    assert schemas == {"200": "TournoisJoues", "404": "ErreurFiche"}
