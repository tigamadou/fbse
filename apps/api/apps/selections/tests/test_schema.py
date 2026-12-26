import json
from typing import Any

import pytest
from drf_spectacular.generators import SchemaGenerator

RESUME = ["slug", "jeu", "categorie", "saison", "joueurs", "image", "prochaine"]
FICHE = [*RESUME, "effectif", "staff", "echeances", "palmares", "methode", "lien"]


@pytest.fixture(scope="module")
def schema() -> Any:
    generateur = SchemaGenerator()  # type: ignore[no-untyped-call]
    return generateur.get_schema(request=None, public=True)  # type: ignore[no-untyped-call]


@pytest.fixture(scope="module")
def composants(schema: Any) -> Any:
    return schema["components"]["schemas"]


@pytest.mark.parametrize(
    ("composant", "cles"),
    [
        ("Selections", ["jeux", "selections", "palmares", "echeances"]),
        ("SelectionResume", RESUME),
        ("Selection", FICHE),
        ("Echeance", ["nom", "lieu", "langue", "debut", "precision", "type", "selections"]),
        ("Resultat", ["rang", "competition", "langue", "mois", "jeu", "categorie", "joueur"]),
        ("LigneSelection", ["pseudo", "nom", "statut", "capitaine", "selections", "rang", "image", "joueur"]),
    ],
)
def test_champs_obligatoires(composants: Any, composant: str, cles: list[str]) -> None:
    assert sorted(composants[composant]["required"]) == sorted(cles)


@pytest.mark.parametrize(
    ("composant", "champ"),
    [
        ("SelectionResume", "image"),
        ("SelectionResume", "prochaine"),
        ("Selection", "methode"),
        ("LigneSelection", "nom"),
        ("LigneSelection", "rang"),
        ("LigneSelection", "selections"),
        ("LigneSelection", "image"),
        ("Resultat", "joueur"),
        ("LigneSelection", "joueur"),
    ],
)
def test_champs_annulables(composants: Any, composant: str, champ: str) -> None:
    assert composants[composant]["properties"][champ]["nullable"] is True


@pytest.mark.parametrize(
    ("composant", "champ", "valeurs"),
    [
        ("Selection", "categorie", ["open", "feminin", "jeunes"]),
        ("Resultat", "categorie", ["open", "feminin", "jeunes"]),
        ("LigneSelection", "statut", ["titulaire", "remplacant"]),
        ("Echeance", "type", ["competition", "preparation"]),
        ("Echeance", "precision", ["jour", "mois"]),
    ],
)
def test_enumerations_en_ligne(composants: Any, composant: str, champ: str, valeurs: list[str]) -> None:
    assert composants[composant]["properties"][champ] == {"oneOf": [{"type": "string", "enum": valeurs}]}


def _mentionne_la_retenue(schema: Any) -> bool:
    texte = json.dumps(schema, ensure_ascii=False, default=str).lower()
    # Seule exception : la clé du document légal (spec 2c, § 13), valeur exacte, sans lien avec la retenue.
    return "mineur" in texte.replace('"protection-des-mineurs"', "")


def test_le_schema_ne_dit_rien_de_la_retenue(schema: Any) -> None:
    assert not _mentionne_la_retenue(schema)


def test_la_cle_du_document_legal_est_admise() -> None:
    assert not _mentionne_la_retenue({"enum": ["protection-des-mineurs"]})


@pytest.mark.parametrize(
    "schema_fautif",
    [
        {"properties": {"mineur": {"type": "boolean"}}},
        {"description": "retenu car mineur"},
        {"description": "voir protection-des-mineurs pour ce joueur"},
        {"description": "protection-des-mineurs : joueur retenu"},
        {"description": "joueur retenu, voir protection-des-mineurs"},
    ],
)
def test_toute_autre_mention_de_la_retenue_est_refusee(schema_fautif: Any) -> None:
    assert _mentionne_la_retenue(schema_fautif)
