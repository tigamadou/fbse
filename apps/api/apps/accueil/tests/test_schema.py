from typing import Any

import pytest
from drf_spectacular.generators import SchemaGenerator


@pytest.fixture(scope="module")
def composants() -> Any:
    generateur = SchemaGenerator()  # type: ignore[no-untyped-call]
    return generateur.get_schema(request=None, public=True)["components"]["schemas"]  # type: ignore[no-untyped-call]


def test_le_statut_d_un_tournoi_est_decrit_en_ligne(composants: Any) -> None:
    statut = composants["AccueilTournoi"]["properties"]["statut"]

    assert [choix["enum"] for choix in statut["oneOf"]] == [["en-cours"], ["a-venir"]]


def test_l_accueil_ne_renomme_pas_l_enumeration_de_la_sante(composants: Any) -> None:
    assert composants["Sante"]["properties"]["statut"] == {"$ref": "#/components/schemas/StatutEnum"}
