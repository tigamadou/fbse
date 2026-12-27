from typing import Any

import pytest
from drf_spectacular.generators import SchemaGenerator

OBJETS = ["general", "presse", "partenariat", "affiliation", "tournoi", "referencement", "signalement"]
ERREURS = ["corps", "objet", "media", "page_concernee", "nom", "courriel", "message", "accord", "langue"]


@pytest.fixture(scope="module")
def schema() -> Any:
    generateur = SchemaGenerator()  # type: ignore[no-untyped-call]
    return generateur.get_schema(request=None, public=True)  # type: ignore[no-untyped-call]


def test_l_envoi_declare_ses_champs(schema: Any) -> None:
    envoi = schema["components"]["schemas"]["Envoi"]

    assert sorted(envoi["required"]) == ["accord", "courriel", "langue", "message", "nom", "objet"]
    assert sorted(envoi["properties"]) == sorted([*envoi["required"], "media", "page_concernee", "site_web"])
    # En ligne : aucun composant nommé d'après le champ
    assert [choix["enum"] for choix in envoi["properties"]["objet"]["oneOf"]] == [[objet] for objet in OBJETS]
    assert "LangueEnum" in str(envoi["properties"]["langue"])
    assert envoi["properties"]["accord"]["type"] == "boolean"


def test_les_reponses_de_l_envoi(schema: Any) -> None:
    operation = schema["paths"]["/api/v1/contact/messages"]["post"]
    composants = schema["components"]["schemas"]

    assert operation["operationId"] == "envoyer_message"
    assert list(operation["requestBody"]["content"]) == ["application/json"]
    assert sorted(operation["responses"]) == ["201", "400", "429"]
    assert "content" not in operation["responses"]["429"]
    assert composants["Reference"]["required"] == ["reference"]
    assert sorted(composants["ErreursEnvoi"]["properties"]) == sorted(ERREURS)
    assert "required" not in composants["ErreursEnvoi"]


def test_le_contact_peut_n_avoir_aucune_coordonnee(schema: Any) -> None:
    contact = schema["components"]["schemas"]["Contact"]

    assert sorted(contact["required"]) == ["coordonnees", "questions"]
    assert contact["properties"]["coordonnees"]["nullable"] is True
    assert schema["paths"]["/api/v1/contact"]["get"]["operationId"] == "lire_contact"
