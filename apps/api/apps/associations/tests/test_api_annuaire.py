"""L'annuaire des associations (spec 3c, § 7, § 9)."""

from typing import Any
from urllib.parse import urlencode

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.associations.tests.fabriques import creer_association
from apps.images.serializers import ImageSerializer
from apps.jeux.tests.fabriques import creer_jeu
from apps.selections.tests.fabriques import creer_image
from apps.teams.tests.fabriques import creer_team

pytestmark = pytest.mark.django_db


def lire(client: Client, **criteres: str) -> Any:
    reponse = client.get(f"/api/v1/associations?{urlencode(criteres)}")
    assert reponse.status_code == 200
    return reponse.json()


def noms(client: Client, **criteres: str) -> list[str]:
    return [ligne["nom"] for ligne in lire(client, **criteres)["associations"]]


def test_une_base_vide(client: Client) -> None:
    annuaire = lire(client, page="99")

    assert {cle: annuaire[cle] for cle in ("base", "total", "page", "par_page", "departements", "associations")} == {
        "base": 0,
        "total": 0,
        "page": 1,
        "par_page": 12,
        "departements": 0,
        "associations": [],
    }


def test_la_ligne_et_les_choix(client: Client) -> None:
    logo = creer_image()
    jeu = creer_jeu(slug="tekken-8", nom="Tekken 8", code="TK8")
    club = creer_association(slug="cec", nom="Cotonou Esports Club", sigle="CEC", image=logo)
    creer_team([jeu], association=club)
    creer_team(association=club)

    annuaire = lire(client)

    assert annuaire["associations"] == [
        {
            "slug": "cec",
            "nom": "Cotonou Esports Club",
            "sigle": "CEC",
            "logo": ImageSerializer(logo).data,
            "ville": "Cotonou",
            "departement": {"cle": "littoral", "nom": "Littoral"},
            "teams": 2,
        }
    ]
    assert len(annuaire["filtres"]["departements"]) == 12
    assert annuaire["filtres"]["villes"] == ["Cotonou"]
    assert annuaire["filtres"]["jeux"] == [{"slug": "tekken-8", "nom": "Tekken 8", "code": "TK8"}]


def test_une_association_non_publiee_est_absente_des_listes_totaux_et_choix(client: Client) -> None:
    creer_association(nom="Visible")
    creer_association(nom="Cachée", ville="Lokossa", departement="mono", publiee=False)

    annuaire = lire(client)

    assert (annuaire["base"], annuaire["total"], annuaire["departements"]) == (1, 1, 1)
    assert annuaire["filtres"]["villes"] == ["Cotonou"]
    assert noms(client, q="Cachée") == []


@pytest.mark.parametrize(
    ("criteres", "attendues"),
    [
        ({"q": "beta"}, ["Béta"]),
        ({"departement": "borgou"}, ["Béta"]),
        ({"ville": "Parakou"}, ["Béta"]),
        ({"jeu": "tekken-8"}, ["Alpha"]),
        ({"inconnu": "x", "departement": "x", "ville": "x", "jeu": "x", "tri": "x"}, ["Alpha", "Béta"]),
    ],
)
def test_chaque_parametre_est_transmis(client: Client, criteres: dict[str, str], attendues: list[str]) -> None:
    jeu = creer_jeu(slug="tekken-8")
    alpha = creer_association(nom="Alpha")
    creer_association(nom="Béta", ville="Parakou", departement="borgou")
    creer_team([jeu], association=alpha)

    assert noms(client, **criteres) == attendues


def test_la_page_est_transmise(client: Client) -> None:
    for _ in range(13):
        creer_association()

    annuaire = lire(client, page="2")

    assert (annuaire["page"], len(annuaire["associations"]), annuaire["total"]) == (2, 1, 13)


def test_les_etats_et_les_methodes(client: Client) -> None:
    reponse = client.get("/api/v1/etats/associations")

    assert (reponse.status_code, reponse.content) == (204, b"")
    assert "no-store" in reponse["Cache-Control"]
    assert "no-store" in client.get("/api/v1/associations")["Cache-Control"]
    for adresse in ("associations", "etats/associations"):
        assert client.post(f"/api/v1/{adresse}").status_code == 405


def test_le_nombre_de_requetes_ne_depend_pas_du_volume(client: Client) -> None:
    logo = creer_image()
    jeu = creer_jeu()

    def ajouter() -> None:
        creer_team([jeu], association=creer_association(image=logo))

    def requetes() -> int:
        with CaptureQueriesContext(connection) as faites:
            lire(client)
        return len(faites)

    ajouter()
    avec_un = requetes()
    for _ in range(11):
        ajouter()

    assert requetes() == avec_un
