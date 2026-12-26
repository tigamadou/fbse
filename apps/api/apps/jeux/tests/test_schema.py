from typing import Any

import pytest
from drf_spectacular.generators import SchemaGenerator

RESUME = ["slug", "nom", "code", "editeur", "genre", "langue", "format", "plateformes", "logo", "tournois", "joueurs"]
FICHE = [
    "slug",
    "nom",
    "code",
    "actif",
    "editeur",
    "genre",
    "presentation",
    "langue",
    "format",
    "plateformes",
    "pegi",
    "logo",
    "banniere",
    "image",
    "reglement",
    "lien",
    "chiffres",
    "a_venir",
    "passes",
    "communautes",
    "teams",
]
PASSE = ["slug", "nom", "langue", "debut", "fin"]


@pytest.fixture(scope="module")
def composants() -> Any:
    generateur = SchemaGenerator()  # type: ignore[no-untyped-call]
    return generateur.get_schema(request=None, public=True)["components"]["schemas"]  # type: ignore[no-untyped-call]


@pytest.mark.parametrize(
    ("composant", "cles"),
    [
        ("ListeJeux", ["jeux"]),
        ("JeuResume", RESUME),
        ("FicheJeu", FICHE),
        ("JeuReglement", ["format", "taille", "langue_fichier", "adresse"]),
        ("JeuLien", ["prefixe", "code"]),
        ("JeuChiffres", ["tournois", "joueurs", "teams", "communautes"]),
        ("JeuTeam", ["slug", "nom", "tag", "logo", "ville", "membres"]),
        ("JeuTournoiPasse", PASSE),
        ("JeuTournoiAnnonce", [*PASSE, "lieu", "statut"]),
        ("JeuCommunaute", ["slug", "nom", "membres"]),
        ("ErreurJeu", ["detail"]),
    ],
)
def test_champs_obligatoires(composants: Any, composant: str, cles: list[str]) -> None:
    assert sorted(composants[composant]["required"]) == sorted(cles)


@pytest.mark.parametrize(
    ("composant", "champ"),
    [
        ("JeuResume", "logo"),
        ("FicheJeu", "logo"),
        ("FicheJeu", "banniere"),
        ("FicheJeu", "image"),
        ("FicheJeu", "reglement"),
        ("FicheJeu", "pegi"),
        ("JeuTeam", "logo"),
    ],
)
def test_champs_annulables(composants: Any, composant: str, champ: str) -> None:
    assert composants[composant]["properties"][champ]["nullable"] is True


@pytest.mark.parametrize(
    ("composant", "champ", "mot", "genre", "valeurs"),
    [
        ("FicheJeu", "pegi", "oneOf", "integer", [3, 7, 12, 16, 18]),
        ("JeuReglement", "format", "anyOf", "string", ["PDF", "XLSX"]),
        ("JeuReglement", "langue_fichier", "anyOf", "string", ["fr", "en"]),
    ],
)
def test_enumerations_en_ligne(
    composants: Any, composant: str, champ: str, mot: str, genre: str, valeurs: list[object]
) -> None:
    [choix] = composants[composant]["properties"][champ][mot]

    assert choix == {"type": genre, "enum": valeurs}


def test_le_statut_d_un_tournoi_est_decrit_en_ligne(composants: Any) -> None:
    assert composants["JeuTournoiAnnonce"]["properties"]["statut"]["oneOf"] == [
        {"type": "string", "enum": ["en-cours"]},
        {"type": "string", "enum": ["a-venir"]},
    ]


def test_le_statut_de_la_sante_garde_son_nom(composants: Any) -> None:
    assert composants["Sante"]["properties"]["statut"] == {"$ref": "#/components/schemas/StatutEnum"}
