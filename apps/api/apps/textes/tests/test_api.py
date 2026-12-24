from datetime import date
from typing import Any
from urllib.parse import urlencode

import pytest
from django.db import OperationalError, connection
from django.test import Client
from django.test.utils import CaptureQueriesContext
from pytest_django import DjangoAssertNumQueries

from apps.textes.services import retirer
from apps.textes.tests.fabriques import creer_document, pdf

pytestmark = pytest.mark.django_db

ROUTE = "/api/v1/federation/textes"
ETAT = "/api/v1/etats/federation/textes"
FAMILLES = [
    "statuts",
    "reglement-interieur",
    "reglement-sportif",
    "reglement-disciplinaire",
    "politiques",
    "assemblees",
]


def lire(client: Client, requete: str = "") -> Any:
    reponse = client.get(f"{ROUTE}{requete}")
    assert reponse.status_code == 200
    return reponse.json()


def titres(client: Client, requete: str = "") -> list[str]:
    return [document["titre"] for document in lire(client, requete)["documents"]]


def compteurs(**totaux: int) -> list[dict[str, Any]]:
    return [{"cle": cle, "total": totaux.get(cle.replace("-", "_"), 0)} for cle in FAMILLES]


def test_forme_exacte(client: Client) -> None:
    contenu = pdf()
    document = creer_document(publie=True, titre_fr="Statuts de la FBSE", version="v2.0", contenu=contenu)

    assert lire(client) == {
        "total": 1,
        "familles": compteurs(statuts=1),
        "documents": [
            {
                "famille": "statuts",
                "titre": "Statuts de la FBSE",
                "langue": "fr",
                "version": "2.0",
                "adopte_le": "2026-03-14",
                "format": "PDF",
                "taille": len(contenu),
                "langue_fichier": "fr",
                "adresse": document.adresse,
            }
        ],
    }


def test_non_publie_absent(client: Client) -> None:
    creer_document(titre_fr="Brouillon")
    retirer(creer_document(publie=True, titre_fr="Retiré"))

    assert lire(client) == {"total": 0, "familles": compteurs(), "documents": []}


def test_tri(client: Client) -> None:
    creer_document(publie=True, famille="assemblees", titre_fr="Assemblée")
    creer_document(publie=True, famille="reglement-sportif", titre_fr="Second", ordre=2)
    creer_document(publie=True, famille="reglement-sportif", titre_fr="Ancien", ordre=1, adopte_le=date(2025, 1, 1))
    creer_document(publie=True, famille="reglement-sportif", titre_fr="Récent", ordre=1, adopte_le=date(2026, 1, 1))
    creer_document(publie=True, famille="reglement-sportif", titre_fr="Plus neuf", ordre=1, adopte_le=date(2026, 1, 1))
    creer_document(publie=True, famille="statuts", titre_fr="Statuts", ordre=9)

    assert titres(client) == ["Statuts", "Plus neuf", "Récent", "Ancien", "Second", "Assemblée"]


def test_filtre_et_recherche(client: Client) -> None:
    creer_document(publie=True, famille="reglement-sportif", titre_fr="Règlement sportif")
    creer_document(publie=True, famille="reglement-sportif", titre_fr="Annexe 1")
    creer_document(publie=True, famille="reglement-interieur", titre_fr="Règlement intérieur")

    liste = lire(client, "?famille=reglement-sportif&q=reglement")

    assert [d["titre"] for d in liste["documents"]] == ["Règlement sportif"]
    assert liste["total"] == 1
    assert liste["familles"] == lire(client)["familles"] == compteurs(reglement_sportif=2, reglement_interieur=1)


def test_recherche_limitee_a_100_caracteres(client: Client) -> None:
    creer_document(publie=True, titre_fr="Statuts")

    def chercher(q: str) -> list[str]:
        return titres(client, f"?{urlencode({'q': q})}")

    # Le 101e caractère et la suite sont ignorés, le 100e compte encore : aucun « z » dans le titre
    assert chercher("statuts".ljust(100) + "z") == ["Statuts"]
    assert chercher("statuts".ljust(99) + "z") == []


@pytest.mark.parametrize("requete", ["?q=REGLEMENT", "?q=règlement", "?q=intérieur+reglem", "?q=INTERIEUR%20REGLEMENT"])
def test_recherche_sans_accents_ni_casse(client: Client, requete: str) -> None:
    creer_document(publie=True, titre_fr="Règlement intérieur")
    creer_document(publie=True, titre_fr="Statuts")

    assert titres(client, requete) == ["Règlement intérieur"]


def test_langue_servie(client: Client) -> None:
    creer_document(publie=True, titre_fr="Statuts", titre_en="Bylaws", ordre=0, langue_fichier="en")
    creer_document(publie=True, titre_fr="Charte", ordre=1)

    en = lire(client, "?langue=en")["documents"]

    assert [(d["titre"], d["langue"], d["langue_fichier"]) for d in en] == [
        ("Bylaws", "en", "en"),
        ("Charte", "fr", "fr"),
    ]
    assert [d["langue"] for d in lire(client)["documents"]] == ["fr", "fr"]
    assert titres(client, "?langue=en&q=bylaws") == ["Bylaws"]
    assert titres(client, "?langue=en&q=charte") == ["Charte"]
    assert titres(client, "?langue=en&q=statuts") == []
    assert titres(client, "?q=bylaws") == []


@pytest.mark.parametrize(
    "requete",
    ["?famille=divers", "?famille=%00", "?q=%00", "?q=" + "a" * 500, "?q=%25_%5C", "?inconnu=1"],
    ids=["famille-inconnue", "famille-nul", "q-nul", "q-500", "q-jokers", "parametre-inconnu"],
)
def test_valeurs_inconnues_repondent_200(client: Client, requete: str) -> None:
    creer_document(publie=True)

    lire(client, requete)


@pytest.mark.parametrize("requete", ["?langue=de", "?langue=", "?langue=EN"])
def test_langue_inconnue_400(client: Client, requete: str) -> None:
    assert client.get(f"{ROUTE}{requete}").status_code == 400


def test_requetes_constantes(client: Client) -> None:
    def requetes() -> int:
        with CaptureQueriesContext(connection) as capture:
            lire(client, "?famille=statuts&q=document&langue=en")
        return len(capture)

    creer_document(publie=True)
    avec_un = requetes()
    for _ in range(5):
        creer_document(publie=True)

    assert lire(client)["total"] == 6
    assert requetes() == avec_un == 2


@pytest.mark.parametrize("adresse", [ROUTE, f"{ROUTE}?langue=de", ETAT])
def test_sans_cache(client: Client, adresse: str) -> None:
    assert "no-store" in client.get(adresse)["Cache-Control"]


def test_etat_lit_la_base(client: Client, django_assert_num_queries: DjangoAssertNumQueries) -> None:
    with django_assert_num_queries(1):
        reponse = client.get(ETAT, HTTP_ACCEPT="text/html")

    # Une liste vide reste présente
    assert (reponse.status_code, reponse.content) == (204, b"")


def test_etat_base_en_panne() -> None:
    def panne(*_: object) -> None:
        raise OperationalError("base indisponible")

    with connection.execute_wrapper(panne):
        reponse = Client(raise_request_exception=False).get(ETAT)

    # Le proxy du site en fait un 503
    assert reponse.status_code == 500
