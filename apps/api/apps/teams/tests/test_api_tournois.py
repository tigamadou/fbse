"""La page des tournois joués d'une team : jamais un mot de sa composition."""

from datetime import date, timedelta
from typing import Any

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.inscriptions.tests.donnees import disputer
from apps.jeux.tests.fabriques import creer_jeu
from apps.jeux.tests.test_lecture_coherente import lire_pendant
from apps.joueurs.tests.fabriques import creer_joueur
from apps.teams.models import Team
from apps.teams.tests.donnees import CAS, creer_retenu
from apps.teams.tests.fabriques import creer_team
from apps.tournois.models import Tournoi

pytestmark = pytest.mark.django_db


def adresse(slug: str, requete: str = "") -> str:
    return f"/api/v1/teams/{slug}/tournois{requete}"


def lire(client: Client, slug: str, requete: str = "") -> Any:
    reponse = client.get(adresse(slug, requete))
    assert reponse.status_code == 200
    return reponse.json()


def disputer_des(team: Team, nombre: int) -> None:
    """Du plus ancien, « t00 », au plus récent."""
    for rang in range(nombre):
        jour = date(2025, 1, 1) + timedelta(days=rang)
        disputer(team=team, slug=f"t{rang:02}", debut=jour, fin=jour)


def test_la_page_complete(client: Client) -> None:
    team = creer_team(slug="titans")
    jeu = creer_jeu(slug="tekken-8", nom="Tekken 8", code="TK8")
    jour: dict[str, Any] = {"debut": date(2025, 3, 1), "fin": date(2025, 3, 2)}
    disputer(creer_joueur(), team, jeux=[jeu], slug="coupe", nom_fr="Coupe", statut="en-cours", **jour)

    assert lire(client, "titans") == {
        "base": 1,
        "total": 1,
        "page": 1,
        "par_page": 20,
        "tournois": [
            {
                "slug": "coupe",
                "nom": "Coupe",
                "langue": "fr",
                "debut": "2025-03-01",
                "fin": "2025-03-02",
                "statut": "en-cours",
                "jeux": [{"slug": "tekken-8", "nom": "Tekken 8", "code": "TK8"}],
                "team": None,
            }
        ],
    }


def test_les_pages_de_vingt(client: Client) -> None:
    disputer_des(creer_team(slug="titans"), 21)

    premiere, seconde = lire(client, "titans"), lire(client, "titans", "?page=2")

    assert (premiere["page"], premiere["total"], premiere["base"], len(premiere["tournois"])) == (1, 21, 21, 20)
    assert (seconde["page"], [t["slug"] for t in seconde["tournois"]]) == (2, ["t00"])
    assert lire(client, "titans", "?page=99") == seconde


def test_une_team_sans_tournoi(client: Client) -> None:
    creer_team(slug="titans")

    assert lire(client, "titans") == {"base": 0, "total": 0, "page": 1, "par_page": 20, "tournois": []}
    assert client.get("/api/v1/etats/teams/titans/tournois").status_code == 204


def test_une_team_inconnue(client: Client) -> None:
    reponse = client.get(adresse("inconnue"))

    assert (reponse.status_code, reponse.json()) == (404, {"detail": "introuvable"})
    assert client.get("/api/v1/etats/teams/inconnue/tournois").status_code == 404


@pytest.mark.parametrize("cas", CAS)
def test_les_alignes_ne_sont_jamais_nommes(client: Client, cas: str) -> None:
    team = creer_team(slug="titans")
    disputer(creer_retenu(cas, pseudo="Cache", slug="cache"), team)

    reponse = client.get(adresse("titans"))

    assert reponse.json()["total"] == 1
    assert b"cache" not in reponse.content.lower()


def test_les_tournois_non_montres_ne_comptent_pas(client: Client) -> None:
    team = creer_team(slug="titans")
    disputer(team=team, slug="montre")
    disputer(team=team, categorie=Tournoi.Categorie.JEUNES)
    disputer(team=team, statut=Tournoi.Statut.BROUILLON)
    disputer(team=team, statut=Tournoi.Statut.ANNULE)

    page = lire(client, "titans")

    assert (page["total"], [t["slug"] for t in page["tournois"]]) == (1, ["montre"])


def test_la_langue(client: Client) -> None:
    disputer(team=creer_team(slug="titans"), nom_fr="Coupe", nom_en="Cup", lieu_en="Cotonou")

    assert [t["nom"] for t in lire(client, "titans", "?langue=en")["tournois"]] == ["Cup"]
    for slug in ("titans", "inconnue"):
        assert client.get(adresse(slug, "?langue=de")).status_code == 400


@pytest.mark.parametrize("route", ["teams/titans/tournois", "etats/teams/titans/tournois"])
def test_lecture_seule_et_jamais_mise_en_cache(client: Client, route: str) -> None:
    creer_team(slug="titans")

    assert client.post(f"/api/v1/{route}").status_code == 405
    assert "no-store" in client.get(f"/api/v1/{route}")["Cache-Control"]


def requetes(client: Client, slug: str) -> int:
    with CaptureQueriesContext(connection) as capture:
        lire(client, slug)
    return len(capture)


def test_le_nombre_de_requetes_ne_depend_pas_du_volume(client: Client) -> None:
    mesures = []
    for nombre in (1, 12):
        team = creer_team(slug=f"avec-{nombre}")
        for _ in range(nombre):
            disputer(creer_joueur(), team, jeux=[creer_jeu(), creer_jeu()])
        mesures.append(requetes(client, team.slug))

    assert mesures[0] == mesures[1]


@pytest.mark.django_db(transaction=True)
def test_une_inscription_ajoutee_pendant_la_lecture_reste_hors_de_la_page(client: Client) -> None:
    team = creer_team(slug="titans")

    def ajouter() -> None:
        disputer(team=team)

    page = lire_pendant(client, "teams/titans/tournois", "inscriptions_inscription", ajouter)

    assert (page["total"], page["tournois"]) == (0, [])
    assert lire(client, "titans")["total"] == 1
