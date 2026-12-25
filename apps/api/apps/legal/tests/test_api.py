from collections.abc import Callable
from typing import Any

import pytest
from django.db import OperationalError, connection
from django.test import Client
from pytest_django import DjangoAssertNumQueries

from apps.legal.tests.fabriques import article, creer_version

pytestmark = pytest.mark.django_db

ROUTE = "/api/v1/legal"
ETAT = "/api/v1/etats/legal"
RICHE = [
    {
        "type": "paragraphe",
        "texte": [{"texte": "Gras", "gras": True}, {"texte": " et "}, {"texte": "lien", "lien": "/contact"}],
    },
    {"type": "liste", "numerotee": False, "elements": [[{"texte": "Un"}], [{"texte": "Deux"}]]},
]
ANGLAIS: dict[str, Any] = {"introduction_en": "Introduction in English.", "articles_en": [article(titre="Purpose")]}


def lire(client: Client, requete: str = "", document: str = "cgu") -> Any:
    reponse = client.get(f"{ROUTE}/{document}{requete}")
    assert reponse.status_code == 200
    return reponse.json()


def test_forme_exacte(client: Client) -> None:
    creer_version(articles_fr=[article("vos-droits", "Vos droits", RICHE)], publiee=True)

    assert lire(client) == {
        "document": "cgu",
        "numero": "1.0",
        "mis_a_jour_le": "2026-09-01",
        "provisoire": True,
        "langue": "fr",
        "introduction": "Introduction.",
        "articles": [{"cle": "vos-droits", "titre": "Vos droits", "corps": RICHE}],
    }


@pytest.mark.parametrize(
    ("requete", "langue", "titre"),
    [("", "fr", "Objet"), ("?langue=fr", "fr", "Objet"), ("?langue=en", "en", "Purpose")],
)
def test_langue_servie(client: Client, requete: str, langue: str, titre: str) -> None:
    creer_version(publiee=True, **ANGLAIS)

    version = lire(client, requete)

    assert (version["langue"], version["articles"][0]["titre"]) == (langue, titre)
    assert version["introduction"] == ("Introduction in English." if langue == "en" else "Introduction.")


def test_sans_traduction_le_francais(client: Client) -> None:
    creer_version(publiee=True)

    version = lire(client, "?langue=en")

    assert (version["langue"], version["introduction"]) == ("fr", "Introduction.")


@pytest.mark.parametrize("langue", ["de", "", "EN"])
def test_langue_inconnue_400(client: Client, langue: str) -> None:
    creer_version(publiee=True)

    assert client.get(f"{ROUTE}/cgu?langue={langue}").status_code == 400


def test_derniere_publiee_servie(client: Client) -> None:
    creer_version(numero="1.9", publiee=True)
    creer_version(numero="1.10", provisoire=False, publiee=True)
    creer_version(numero="2.0")

    version = lire(client)

    assert (version["numero"], version["provisoire"]) == ("1.10", False)


@pytest.mark.parametrize("cas", ["document-inconnu", "rien-de-publie", "brouillon-seul"])
def test_introuvable(client: Client, cas: str) -> None:
    document = "inconnu" if cas == "document-inconnu" else "cgu"
    if cas == "brouillon-seul":
        creer_version()
    creer_version(document="confidentialite", publiee=True)

    lecture = client.get(f"{ROUTE}/{document}")
    etat = client.get(f"{ETAT}/{document}")

    assert lecture.status_code == 404
    assert list(lecture.json()) == ["detail"]
    assert (etat.status_code, etat.content) == (404, b"")


def test_etat_204(client: Client, django_assert_num_queries: DjangoAssertNumQueries) -> None:
    creer_version(publiee=True)

    with django_assert_num_queries(1):
        reponse = client.get(f"{ETAT}/cgu", HTTP_ACCEPT="text/html")

    assert (reponse.status_code, reponse.content) == (204, b"")


def panne(execute: Callable[..., Any], sql: str, params: Any, many: bool, context: dict[str, Any]) -> Any:
    raise OperationalError("base indisponible")


@pytest.mark.parametrize("document", ["cgu", "inconnu"])
@pytest.mark.parametrize("route", [ROUTE, ETAT], ids=["lecture", "etat"])
def test_base_en_panne(route: str, document: str) -> None:
    creer_version(publiee=True)

    with connection.execute_wrapper(panne):
        reponse = Client(raise_request_exception=False).get(f"{route}/{document}")

    assert reponse.status_code == 500


@pytest.mark.parametrize(
    ("adresse", "statut"),
    [
        (f"{ROUTE}/cgu", 200),
        (f"{ETAT}/cgu", 204),
        (f"{ROUTE}/inconnu", 404),
        (f"{ETAT}/inconnu", 404),
        (f"{ROUTE}/cgu?langue=de", 400),
    ],
)
def test_sans_cache(client: Client, adresse: str, statut: int) -> None:
    creer_version(publiee=True)

    reponse = client.get(adresse)

    assert reponse.status_code == statut
    assert "no-store" in reponse["Cache-Control"]


@pytest.mark.parametrize("route", [ROUTE, ETAT], ids=["lecture", "etat"])
def test_methodes(client: Client, route: str) -> None:
    assert client.post(f"{route}/cgu").status_code == 405
