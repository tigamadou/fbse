from typing import Any

import pytest
from django.db import OperationalError, connection
from django.test import Client

from apps.selections.tests.donnees import image_json, selection_complete

pytestmark = pytest.mark.django_db


def test_liste_forme_exacte(client: Client) -> None:
    donnees = selection_complete()
    concernees = [{"slug": "tekken-8-open", "jeu": "Tekken 8", "categorie": "open"}]
    mondial: dict[str, Any] = {
        "nom": "Mondial",
        "lieu": "",
        "langue": "fr",
        "debut": f"{donnees.mois:%Y-%m}",
        "precision": "mois",
        "type": "competition",
        "selections": concernees,
    }

    reponse = client.get("/api/v1/selections")

    assert reponse.status_code == 200
    assert reponse.json() == {
        "jeux": [{"nom": "Tekken 8", "code": "TK8"}],
        "selections": [
            {
                "slug": "tekken-8-open",
                "jeu": {"nom": "Tekken 8", "code": "TK8"},
                "categorie": "open",
                "saison": "2026–2027",
                "joueurs": 1,
                "image": image_json(donnees.equipe),
                "prochaine": mondial,
            }
        ],
        "palmares": [
            {
                "rang": 2,
                "competition": "Afrique",
                "langue": "fr",
                "mois": "2026-03",
                "jeu": "Tekken 8",
                "categorie": "open",
                "joueur": "Kpakpato",
            }
        ],
        "echeances": [mondial],
    }


def test_la_liste_ne_porte_aucun_nom_de_joueur(client: Client) -> None:
    selection_complete()

    reponse = client.get("/api/v1/selections")

    assert b"Rodrigue" not in reponse.content
    assert b"Ahouansou" not in reponse.content
    assert "nom" not in reponse.json()["palmares"][0]
    assert "effectif" not in reponse.json()["selections"][0]


def test_liste_vide(client: Client) -> None:
    assert client.get("/api/v1/selections").json() == {"jeux": [], "selections": [], "palmares": [], "echeances": []}


def test_filtres_par_la_route(client: Client) -> None:
    selection_complete()

    assert client.get("/api/v1/selections?categorie=jeunes").json()["selections"] == []
    assert len(client.get("/api/v1/selections?jeu=TK8&categorie=open").json()["selections"]) == 1
    assert len(client.get("/api/v1/selections?jeu=%00&categorie=x").json()["selections"]) == 1


def test_etat_base_en_panne() -> None:
    def panne(*_: object) -> None:
        raise OperationalError("base indisponible")

    with connection.execute_wrapper(panne):
        reponse = Client(raise_request_exception=False).get("/api/v1/etats/selections")

    # Le proxy du site en fait un 503
    assert reponse.status_code == 500
