"""La page des tournois joués d'un joueur."""

from datetime import date, timedelta
from typing import Any

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.inscriptions.tests.donnees import disputer
from apps.jeux.tests.fabriques import creer_jeu
from apps.jeux.tests.test_lecture_coherente import lire_pendant
from apps.joueurs.models import Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.teams.tests.donnees import CAS, creer_retenu
from apps.teams.tests.fabriques import creer_team
from apps.tournois.models import Tournoi

pytestmark = pytest.mark.django_db

INTROUVABLE = {"detail": "introuvable"}


def adresse(slug: str, requete: str = "") -> str:
    return f"/api/v1/joueurs/{slug}/tournois{requete}"


def lire(client: Client, slug: str, requete: str = "") -> Any:
    reponse = client.get(adresse(slug, requete))
    assert reponse.status_code == 200
    return reponse.json()


def disputer_des(joueur: Joueur, nombre: int) -> None:
    """Du plus ancien, « t00 », au plus récent."""
    for rang in range(nombre):
        jour = date(2025, 1, 1) + timedelta(days=rang)
        disputer(joueur, slug=f"t{rang:02}", debut=jour, fin=jour)


def test_la_page_complete(client: Client) -> None:
    joueur = creer_joueur(slug="nado")
    jeux = [creer_jeu(slug="tekken-8", nom="Tekken 8", code="TK8"), creer_jeu(slug="ea", nom="EA", code="EA")]
    jour: dict[str, Any] = {"debut": date(2025, 3, 1), "fin": date(2025, 3, 2)}
    disputer(joueur, jeux=jeux, slug="coupe", nom_fr="Coupe", **jour)

    assert lire(client, "nado") == {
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
                "statut": "termine",
                "jeux": [
                    {"slug": "tekken-8", "nom": "Tekken 8", "code": "TK8"},
                    {"slug": "ea", "nom": "EA", "code": "EA"},
                ],
            }
        ],
    }


def test_les_pages_de_vingt(client: Client) -> None:
    disputer_des(creer_joueur(slug="nado"), 21)

    premiere, seconde = lire(client, "nado"), lire(client, "nado", "?page=2")

    assert (premiere["page"], premiere["total"], premiere["base"]) == (1, 21, 21)
    assert [t["slug"] for t in premiere["tournois"]] == [f"t{rang:02}" for rang in range(20, 0, -1)]
    assert (seconde["page"], [t["slug"] for t in seconde["tournois"]]) == (2, ["t00"])
    assert lire(client, "nado", "?page=99") == seconde
    for ignoree in ("?page=0", "?page=x", "?page=%00", "?par_page=100"):
        assert lire(client, "nado", ignoree) == premiere


def test_les_tournois_en_team_ne_sont_pas_les_siens(client: Client) -> None:
    joueur = creer_joueur(slug="nado")
    team = creer_team(slug="titans", nom="Cotonou Titans", tag="CTN")
    disputer(joueur, team, slug="coupe-en-team")

    assert lire(client, "nado") == {"base": 0, "total": 0, "page": 1, "par_page": 20, "tournois": []}
    fiche = client.get("/api/v1/joueurs/nado").json()
    assert fiche["tournois"] == {"nombre": 0, "derniers": []}
    assert b"coupe-en-team" not in client.get("/api/v1/joueurs/nado").content
    [ligne] = [j for j in client.get("/api/v1/joueurs").json()["joueurs"] if j["slug"] == "nado"]
    assert ligne["tournois"] == 0


def test_un_joueur_sans_tournoi(client: Client) -> None:
    creer_joueur(slug="nado")

    assert lire(client, "nado") == {"base": 0, "total": 0, "page": 1, "par_page": 20, "tournois": []}
    assert client.get("/api/v1/etats/joueurs/nado/tournois").status_code == 204


@pytest.mark.parametrize("cas", CAS)
def test_un_joueur_retenu_repond_comme_un_inconnu(client: Client, cas: str) -> None:
    retenu = creer_retenu(cas, pseudo="Cache", slug="cache")
    disputer(retenu)
    disputer(retenu, creer_team())

    for prefixe in ("joueurs", "etats/joueurs"):
        reponses = [client.get(f"/api/v1/{prefixe}/{slug}/tournois") for slug in ("cache", "inconnu")]
        assert [r.status_code for r in reponses] == [404, 404]
        assert reponses[0].content == reponses[1].content
        assert dict(reponses[0].headers) == dict(reponses[1].headers)
    assert client.get(adresse("cache")).json() == INTROUVABLE


def test_les_tournois_non_montres_ne_comptent_pas(client: Client) -> None:
    joueur = creer_joueur(slug="nado")
    disputer(joueur, slug="montre")
    disputer(joueur, categorie=Tournoi.Categorie.JEUNES)
    disputer(joueur, statut=Tournoi.Statut.BROUILLON)
    disputer(joueur, statut=Tournoi.Statut.ANNULE)

    page = lire(client, "nado")

    assert (page["total"], [t["slug"] for t in page["tournois"]]) == (1, ["montre"])


def test_la_langue(client: Client) -> None:
    disputer(creer_joueur(slug="nado"), nom_fr="Coupe", nom_en="Cup", lieu_en="Cotonou")

    def lus(requete: str) -> list[tuple[str, str]]:
        return [(t["nom"], t["langue"]) for t in lire(client, "nado", requete)["tournois"]]

    assert (lus(""), lus("?langue=en")) == ([("Coupe", "fr")], [("Cup", "en")])
    for slug in ("nado", "inconnu"):
        assert client.get(adresse(slug, "?langue=de")).status_code == 400


@pytest.mark.parametrize("route", ["joueurs/nado/tournois", "etats/joueurs/nado/tournois"])
def test_lecture_seule_et_jamais_mise_en_cache(client: Client, route: str) -> None:
    creer_joueur(slug="nado")

    assert client.post(f"/api/v1/{route}").status_code == 405
    assert "no-store" in client.get(f"/api/v1/{route}")["Cache-Control"]


def requetes(client: Client, slug: str) -> int:
    with CaptureQueriesContext(connection) as capture:
        lire(client, slug)
    return len(capture)


def test_le_nombre_de_requetes_ne_depend_pas_du_volume(client: Client) -> None:
    mesures = []
    for nombre in (1, 12):
        joueur = creer_joueur(slug=f"avec-{nombre}")
        for _ in range(nombre):
            disputer(joueur, jeux=[creer_jeu(), creer_jeu()])
        mesures.append(requetes(client, joueur.slug))

    assert mesures[0] == mesures[1]


@pytest.mark.django_db(transaction=True)
def test_une_inscription_ajoutee_pendant_la_lecture_reste_hors_de_la_page(client: Client) -> None:
    joueur = creer_joueur(slug="nado")

    def ajouter() -> None:
        disputer(joueur)

    page = lire_pendant(client, "joueurs/nado/tournois", "inscriptions_inscription", ajouter)

    assert (page["total"], page["tournois"]) == (0, [])
    assert lire(client, "nado")["total"] == 1
