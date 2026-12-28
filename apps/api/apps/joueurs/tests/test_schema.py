from typing import Any

import pytest
from drf_spectacular.generators import SchemaGenerator

ROLE_TENU = ["role", "capitaine", "jeu"]
FICHE = [
    "slug",
    "pseudo",
    "nom",
    "image",
    "departement",
    "jeux",
    "depuis",
    "teams",
    "gamertags",
    "passages",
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
        ("JeuCite", ["slug", "nom", "code"]),
        ("TeamCitee", ["slug", "nom", "tag"]),
        ("DepartementCite", ["cle", "nom"]),
        ("LienFiche", ["prefixe", "code"]),
        ("PassageJoueur", [*ROLE_TENU, "entree", "sortie", "team"]),
        ("Gamertag", ["plateforme", "identifiant"]),
        ("FicheJoueur", FICHE),
        ("ErreurFiche", ["detail"]),
        ("TournoiJoue", ["slug", "nom", "langue", "debut", "fin", "statut", "jeux", "team"]),
        ("TournoisDuProfil", ["nombre", "derniers"]),
        ("TournoisJoues", ["base", "total", "page", "par_page", "tournois"]),
        ("LigneJoueur", ["slug", "pseudo", "nom", "image", "departement", "teams", "jeux", "tournois"]),
        ("FiltresJoueurs", ["jeux", "departements", "teams"]),
        ("AnnuaireJoueurs", ["base", "total", "page", "par_page", "joueurs", "lettres", "filtres"]),
    ],
)
def test_champs_obligatoires(composants: Any, composant: str, cles: list[str]) -> None:
    assert sorted(composants[composant]["required"]) == sorted(cles)


@pytest.mark.parametrize(
    ("composant", "champ"),
    [
        ("FicheJoueur", "nom"),
        ("LigneJoueur", "nom"),
        ("FicheJoueur", "image"),
        ("FicheJoueur", "departement"),
        ("PassageJoueur", "jeu"),
        ("PassageJoueur", "sortie"),
        ("LigneJoueur", "image"),
        ("LigneJoueur", "departement"),
        ("TournoiJoue", "team"),
    ],
)
def test_champs_annulables(composants: Any, composant: str, champ: str) -> None:
    assert composants[composant]["properties"][champ]["nullable"] is True


def test_le_role_est_decrit_en_ligne(composants: Any) -> None:
    assert composants["PassageJoueur"]["properties"]["role"] == {
        "oneOf": [{"type": "string", "enum": ["joueur", "manager", "entraineur"]}]
    }


@pytest.mark.parametrize(("champ", "valeurs"), [("statut", ["en-cours", "termine"]), ("langue", ["fr", "en"])])
def test_les_choix_d_un_tournoi_joue_sont_decrits_en_ligne(composants: Any, champ: str, valeurs: list[str]) -> None:
    decrit = composants["TournoiJoue"]["properties"][champ]

    assert decrit == {"oneOf": [{"type": "string", "enum": [valeur]} for valeur in valeurs]}


def test_la_page_des_tournois_joues_est_decrite() -> None:
    generateur = SchemaGenerator()  # type: ignore[no-untyped-call]
    chemins = generateur.get_schema(request=None, public=True)["paths"]  # type: ignore[no-untyped-call]
    operation = chemins["/api/v1/joueurs/{slug}/tournois"]["get"]

    assert operation["operationId"] == "lister_tournois_joueur"
    assert sorted(p["name"] for p in operation["parameters"]) == ["langue", "page", "slug"]
    schemas = {
        code: reponse["content"]["application/json"]["schema"]["$ref"].rsplit("/", 1)[1]
        for code, reponse in operation["responses"].items()
    }
    assert schemas == {"200": "TournoisJoues", "404": "ErreurFiche"}
