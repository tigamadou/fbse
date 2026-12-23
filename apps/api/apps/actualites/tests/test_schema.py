from typing import Any

import pytest
from drf_spectacular.generators import SchemaGenerator

BLOCS = ["paragraphe", "intertitre", "citation", "liste", "tableau", "image"]
RESUME = ["slug", "categorie", "titre", "chapo", "langue", "publie_le", "minutes", "image"]
ARTICLE = [*RESUME, "description_photo", "legende", "credit", "signature", "corps", "tournoi", "lies", "lien"]


@pytest.fixture(scope="module")
def composants() -> Any:
    generateur = SchemaGenerator()  # type: ignore[no-untyped-call]
    return generateur.get_schema(request=None, public=True)["components"]["schemas"]  # type: ignore[no-untyped-call]


def valeurs(composants: Any, schema: Any) -> Any:
    """Valeurs permises, en suivant la référence vers une énumération."""
    if "$ref" in schema:
        schema = composants[schema["$ref"].rsplit("/", 1)[1]]
    return schema["enum"]


def test_le_bloc_est_une_union_discriminee(composants: Any) -> None:
    bloc = composants["Bloc"]

    assert len(bloc["oneOf"]) == 6
    assert bloc["discriminator"]["propertyName"] == "type"
    for nature, reference in bloc["discriminator"]["mapping"].items():
        assert valeurs(composants, composants[reference.rsplit("/", 1)[1]]["properties"]["type"]) == [nature]
    assert sorted(bloc["discriminator"]["mapping"]) == sorted(BLOCS)


def test_champs_de_l_article(composants: Any) -> None:
    assert sorted(composants["Article"]["required"]) == sorted(ARTICLE)
    assert sorted(composants["ArticleResume"]["required"]) == sorted(RESUME)
    assert composants["Article"]["properties"]["corps"] == {
        "type": "array",
        "items": {"$ref": "#/components/schemas/Bloc"},
    }
    assert composants["Segment"]["required"] == ["texte"]
    assert valeurs(composants, composants["BlocIntertitre"]["properties"]["niveau"]) == [2, 3]


@pytest.mark.parametrize(
    ("composant", "champ"), [("Article", "image"), ("Article", "tournoi"), ("ListeActualites", "vedette")]
)
def test_champs_annulables(composants: Any, composant: str, champ: str) -> None:
    assert composants[composant]["properties"][champ]["nullable"] is True
