from typing import Any

import pytest
from django.db import OperationalError, connection
from django.test import Client
from pytest_django import DjangoAssertNumQueries

from apps.actualites.tests.fabriques import creer_image
from apps.federation.tests.fabriques import creer_commission, creer_ligue, creer_mandat, creer_membre

pytestmark = pytest.mark.django_db

ADRESSE = "/api/v1/federation/bureau"
ETAT = "/api/v1/etats/federation/bureau"


def lire(client: Client, requete: str = "") -> Any:
    reponse = client.get(f"{ADRESSE}{requete}")
    assert reponse.status_code == 200
    return reponse.json()


def test_un_bureau_vide(client: Client) -> None:
    assert lire(client) == {"mandat": None, "membres": [], "commissions": [], "ligues": []}


def test_le_bureau_complet(client: Client) -> None:
    creer_mandat()
    creer_membre(nom="Prénom Nom", fonction_fr="Président", presentation_fr="Présentation.")
    creer_commission(nom_fr="Commission sportive", role_fr="Calendrier", description_fr="Description.", membres=7)
    creer_ligue(departement="zou", responsable="Prénom Nom", role="correspondant", etat="en-creation")

    assert lire(client) == {
        "mandat": {"debut": 2025, "fin": 2029},
        "membres": [
            {
                "nom": "Prénom Nom",
                "fonction": "Président",
                "presentation": "Présentation.",
                "langue": "fr",
                "image": None,
            }
        ],
        "commissions": [
            {
                "nom": "Commission sportive",
                "role": "Calendrier",
                "description": "Description.",
                "langue": "fr",
                "presidence": "Prénom Nom",
                "membres": 7,
            }
        ],
        "ligues": [
            {"departement": "Zou", "etat": "en-creation", "responsable": "Prénom Nom", "role": "correspondant"}
        ],
    }


def test_la_photo_d_un_membre_est_servie(client: Client) -> None:
    image = creer_image()
    creer_membre(image=image)

    servie = lire(client)["membres"][0]["image"]

    assert servie == {
        "adresse": image.adresse,
        "largeur": 32,
        "hauteur": 18,
        "partage": image.partage,
        "declinaisons": image.declinaisons,
    }
    assert servie["adresse"].startswith("/media/")


def test_en_anglais_chaque_element_choisit_sa_langue(client: Client) -> None:
    creer_membre(
        ordre=1, fonction_fr="Président", presentation_fr="Texte", fonction_en="President", presentation_en="Text"
    )
    creer_membre(ordre=2, fonction_fr="Trésorière", presentation_fr="Texte", fonction_en="Treasurer")
    creer_commission(nom_fr="Discipline", role_fr="Sanctions", role_en="Sanctions", description_en="Text")

    bureau = lire(client, "?langue=en")

    assert [(m["fonction"], m["presentation"], m["langue"]) for m in bureau["membres"]] == [
        ("President", "Text", "en"),
        ("Trésorière", "Texte", "fr"),
    ]
    assert [(c["nom"], c["role"], c["langue"]) for c in bureau["commissions"]] == [("Discipline", "Sanctions", "fr")]


def test_le_nombre_de_requetes_ne_depend_pas_du_volume(
    client: Client, django_assert_num_queries: DjangoAssertNumQueries
) -> None:
    creer_mandat()
    creer_membre(image=creer_image())
    creer_commission()
    creer_ligue()
    with django_assert_num_queries(4):
        lire(client)

    for _ in range(4):
        creer_membre(image=creer_image())
        creer_commission()
        creer_ligue()

    with django_assert_num_queries(4):
        lire(client)


def test_langue_inconnue(client: Client) -> None:
    assert client.get(f"{ADRESSE}?langue=de").status_code == 400


@pytest.mark.parametrize("adresse", [ADRESSE, f"{ADRESSE}?langue=de", ETAT])
def test_pas_de_cache(client: Client, adresse: str) -> None:
    assert "no-store" in client.get(adresse)["Cache-Control"]


def test_etat_du_bureau_lit_la_base(client: Client, django_assert_num_queries: DjangoAssertNumQueries) -> None:
    with django_assert_num_queries(1):
        reponse = client.get(ETAT)

    # Un bureau vide reste présent
    assert (reponse.status_code, reponse.content) == (204, b"")


def test_etat_du_bureau_base_en_panne() -> None:
    def panne(*_: object) -> None:
        raise OperationalError("base indisponible")

    with connection.execute_wrapper(panne):
        reponse = Client(raise_request_exception=False).get(ETAT)

    # Le proxy du site en fait un 503
    assert reponse.status_code == 500
