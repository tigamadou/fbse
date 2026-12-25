from typing import Any

import pytest
from drf_spectacular.generators import SchemaGenerator

VERSION = ["document", "numero", "mis_a_jour_le", "provisoire", "langue", "introduction", "articles"]


@pytest.fixture(scope="module")
def composants() -> Any:
    generateur = SchemaGenerator()  # type: ignore[no-untyped-call]
    return generateur.get_schema(request=None, public=True)["components"]["schemas"]  # type: ignore[no-untyped-call]


def references(noms: list[str]) -> list[dict[str, str]]:
    return [{"$ref": f"#/components/schemas/{nom}"} for nom in noms]


def test_champs_requis(composants: Any) -> None:
    assert sorted(composants["VersionLegale"]["required"]) == sorted(VERSION)
    assert sorted(composants["ArticleLegal"]["required"]) == ["cle", "corps", "titre"]


def test_document_en_ligne(composants: Any) -> None:
    cles = ["mentions-legales", "cgu", "confidentialite", "protection-des-mineurs"]

    assert composants["VersionLegale"]["properties"]["document"]["anyOf"] == [{"type": "string", "enum": cles}]


def test_corps_limite_aux_paragraphes_et_aux_listes(composants: Any) -> None:
    corps = composants["ArticleLegal"]["properties"]["corps"]

    assert (corps["type"], corps["items"]) == ("array", {"$ref": "#/components/schemas/BlocLegal"})
    assert composants["BlocLegal"]["oneOf"] == references(["BlocParagraphe", "BlocListe"])
    # Les blocs des actualités ne changent pas
    assert composants["Bloc"]["oneOf"] == references(
        [f"Bloc{nature}" for nature in ("Paragraphe", "Intertitre", "Citation", "Liste", "Tableau", "Image")]
    )
