from typing import Any

import pytest
from drf_spectacular.generators import SchemaGenerator

LIGUE = ["departement", "etat", "responsable", "role"]
CONTRAT = {
    "Presentation": ["dates", "chiffres", "ligues"],
    "DateCle": ["mois", "titre", "texte", "langue"],
    "ChiffreFederation": ["cle", "valeur"],
    "Ligue": LIGUE,
    "Bureau": ["mandat", "membres", "commissions", "ligues"],
    "Mandat": ["debut", "fin"],
    "Membre": ["nom", "fonction", "presentation", "langue", "image"],
    "Commission": ["nom", "role", "description", "langue", "presidence", "membres"],
}


@pytest.fixture(scope="module")
def composants() -> Any:
    generateur = SchemaGenerator()  # type: ignore[no-untyped-call]
    return generateur.get_schema(request=None, public=True)["components"]["schemas"]  # type: ignore[no-untyped-call]


@pytest.mark.parametrize("composant", CONTRAT)
def test_champs_de_la_presentation_et_du_bureau(composants: Any, composant: str) -> None:
    assert sorted(composants[composant]["required"]) == sorted(CONTRAT[composant])


@pytest.mark.parametrize(
    ("composant", "champ", "valeurs"),
    [
        ("Ligue", "etat", ["active", "en-creation"]),
        ("Ligue", "role", ["president", "correspondant", ""]),
        ("ChiffreFederation", "cle", ["joueurs", "teams", "tournois", "departements", "lieux"]),
    ],
)
def test_les_valeurs_fermees_sont_decrites_en_ligne(
    composants: Any, composant: str, champ: str, valeurs: list[str]
) -> None:
    assert composants[composant]["properties"][champ]["oneOf"] == [
        {"type": "string", "enum": [valeur]} for valeur in valeurs
    ]


@pytest.mark.parametrize(("composant", "champ"), [("Bureau", "mandat"), ("Membre", "image")])
def test_le_mandat_et_la_photo_sont_annulables(composants: Any, composant: str, champ: str) -> None:
    assert composants[composant]["properties"][champ]["nullable"] is True
