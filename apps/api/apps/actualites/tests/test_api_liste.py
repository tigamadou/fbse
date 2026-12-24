from datetime import datetime
from typing import Any

import pytest
from django.db import OperationalError, connection
from django.test import Client
from django.test.utils import CaptureQueriesContext
from django.utils import timezone
from pytest_django import DjangoAssertNumQueries

from apps.actualites.tests.fabriques import creer_article, creer_image, paragraphe

pytestmark = pytest.mark.django_db

LE = datetime(2026, 10, 2, 10, tzinfo=timezone.get_fixed_timezone(60))


def lire(client: Client, requete: str = "") -> Any:
    reponse = client.get(f"/api/v1/actualites{requete}")
    assert reponse.status_code == 200
    return reponse.json()


def requetes(client: Client) -> int:
    with CaptureQueriesContext(connection) as capture:
        lire(client)
    return len(capture)


def test_liste_requetes_constantes(client: Client) -> None:
    creer_article(vedette=True, image=creer_image())
    creer_article(image=creer_image())
    avec_une_carte = requetes(client)

    for _ in range(5):
        creer_article(image=creer_image())

    assert len(lire(client)["articles"]) == 6
    assert requetes(client) == avec_une_carte


def test_liste_forme_exacte(client: Client) -> None:
    image = creer_image()
    creer_article(slug="vedette", titre_fr="Vedette", chapo_fr="Un chapô", vedette=True, publie_le=LE, image=image)
    creer_article(slug="autre", titre_fr="Autre", chapo_fr="Chapô", categorie="institution", publie_le=LE)

    assert lire(client) == {
        "vedette": {
            "slug": "vedette",
            "categorie": "competition",
            "titre": "Vedette",
            "chapo": "Un chapô",
            "langue": "fr",
            "publie_le": "2026-10-02T10:00:00+01:00",
            "minutes": 1,
            "image": {
                "adresse": image.adresse,
                "largeur": 32,
                "hauteur": 18,
                "partage": image.partage,
                "declinaisons": image.declinaisons,
            },
        },
        "articles": [
            {
                "slug": "autre",
                "categorie": "institution",
                "titre": "Autre",
                "chapo": "Chapô",
                "langue": "fr",
                "publie_le": "2026-10-02T10:00:00+01:00",
                "minutes": 1,
                "image": None,
            }
        ],
        "page": 1,
        "par_page": 6,
        "total": 1,
    }


def test_langue_servie_article_par_article(client: Client) -> None:
    creer_article(titre_en="Translated", chapo_en="Standfirst", corps_en=[paragraphe("Text.")])
    creer_article(titre_fr="Non traduit")

    articles = lire(client, "?langue=en")["articles"]

    assert [(a["titre"], a["langue"]) for a in articles] == [("Non traduit", "fr"), ("Translated", "en")]


def test_liste_filtre_recherche_page(client: Client) -> None:
    for numero in range(7):
        creer_article(titre_fr=f"Sélection {numero}", categorie="selection", vedette=True)
    creer_article(titre_fr="Sélection", categorie="institution")
    creer_article(titre_fr="Autre", categorie="selection")

    liste = lire(client, "?categorie=selection&q=selection&page=2")

    assert (liste["vedette"], liste["page"], liste["total"]) == (None, 2, 7)
    assert [a["titre"] for a in liste["articles"]] == ["Sélection 0"]


@pytest.mark.parametrize(
    "requete",
    ["?categorie=sport", "?page=abc", "?page=-3", "?page=" + "9" * 30, "?q=%00", "?q=" + "a" * 500, "?inconnu=1",
     "?categorie=%00&q=%25_%5C"],
)  # fmt: skip
def test_liste_valeurs_inconnues_repondent_200(client: Client, requete: str) -> None:
    creer_article()

    assert lire(client, requete)["page"] == 1


@pytest.mark.parametrize("requete", ["?langue=de", "?langue=", "?langue=EN"])
def test_langue_inconnue_400(client: Client, requete: str) -> None:
    assert client.get(f"/api/v1/actualites{requete}").status_code == 400


def test_etat_liste_lit_la_base(client: Client, django_assert_num_queries: DjangoAssertNumQueries) -> None:
    with django_assert_num_queries(1):
        reponse = client.get("/api/v1/etats/actualites")

    # Une liste vide reste présente
    assert reponse.status_code == 204


def test_etat_liste_base_en_panne() -> None:
    def panne(*_: object) -> None:
        raise OperationalError("base indisponible")

    with connection.execute_wrapper(panne):
        reponse = Client(raise_request_exception=False).get("/api/v1/etats/actualites")

    # Le proxy du site en fait un 503
    assert reponse.status_code == 500
