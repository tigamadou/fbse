"""L'annuaire des tournois : lignes, filtres, tris, pagination et état (spec 4a, § 7 et § 11)."""

from collections.abc import Callable
from datetime import UTC, date, datetime
from typing import Any

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.federation.models import Departement
from apps.inscriptions.tests.fabriques import creer_epreuve, creer_inscription
from apps.jeux.tests.fabriques import creer_jeu
from apps.jeux.tests.test_lecture_coherente import lire_pendant
from apps.lieux.tests.fabriques import creer_lieu
from apps.tournois.models import Tournoi
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db

Fixer = Callable[[str], None]


@pytest.fixture(autouse=True)
def maintenant(monkeypatch: pytest.MonkeyPatch) -> Fixer:
    """Aujourd'hui est fixé ; l'appel le change."""

    def fixer(instant: str) -> None:
        moment = datetime.fromisoformat(instant).astimezone(UTC)
        monkeypatch.setattr("django.utils.timezone.now", lambda: moment)

    fixer("2026-10-06T12:00Z")
    return fixer


def tournoi(debut: str = "2026-10-20", fin: str | None = None, **champs: Any) -> Tournoi:
    return creer_tournoi(debut=date.fromisoformat(debut), fin=date.fromisoformat(fin or debut), **champs)


def lire(client: Client, **parametres: Any) -> Any:
    reponse = client.get("/api/v1/tournois", parametres)
    assert reponse.status_code == 200
    return reponse.json()


def slugs(reponse: Any) -> list[str]:
    return [ligne["slug"] for ligne in reponse["tournois"]]


def test_ligne_entiere(client: Client) -> None:
    jeu = creer_jeu(slug="tekken-8", nom="Tekken 8", code="TK8", ordre=1)
    autre = creer_jeu(slug="ea-fc", nom="EA FC", code="FC", ordre=2)
    creer_jeu(actif=False)
    lieu = creer_lieu(nom="Palais des Sports", ville="Cotonou", departement="littoral")
    epreuve = creer_epreuve(
        places=128,
        jeux=[jeu],
        slug="open-tekken",
        nom_fr="Open Tekken",
        debut=date(2026, 10, 10),
        fin=date(2026, 10, 11),
        lieu_accueil=lieu,
    )
    for _ in range(3):
        creer_inscription(epreuve)
    creer_inscription(epreuve, etat="retiree")

    assert lire(client) == {
        "base": 1,
        "total": 1,
        "page": 1,
        "par_page": 20,
        "tournois": [
            {
                "slug": "open-tekken",
                "nom": "Open Tekken",
                "langue": "fr",
                "debut": "2026-10-10",
                "fin": "2026-10-11",
                "statut": "a-venir",
                "jeux": [{"slug": "tekken-8", "nom": "Tekken 8", "code": "TK8"}],
                "format": {"participants": "joueurs", "titulaires": None},
                "en_ligne": False,
                "lieu": "Palais des Sports, Cotonou",
                "label": "officiel",
                "categorie": "open",
                "departement": {"cle": "littoral", "nom": "Littoral"},
                "inscrits": 3,
                "places": 128,
                "ouverture": None,
            }
        ],
        "filtres": {
            "jeux": [
                {"slug": "tekken-8", "nom": "Tekken 8", "code": "TK8"},
                {"slug": autre.slug, "nom": "EA FC", "code": "FC"},
            ],
            "departements": [{"cle": cle, "nom": str(Departement(cle).label)} for cle in Departement.values],
            "lieu": None,
            "communaute": None,
        },
    }


def test_ligne_de_teams_plusieurs_jeux_et_en_ligne(client: Client) -> None:
    premier, second = creer_jeu(), creer_jeu()
    mixte = tournoi(slug="mixte", nom_en="Mixed", jeux=[second, premier], en_ligne=True)
    mixte.liaisons.filter(jeu=second).update(participants="teams", titulaires=5, places=8)
    mixte.liaisons.filter(jeu=premier).update(places=16)
    teams = tournoi("2026-10-21", slug="teams", jeux=[premier, second])
    teams.liaisons.update(participants="teams", titulaires=5)

    ligne, commune = lire(client)["tournois"]

    assert [jeu["slug"] for jeu in ligne["jeux"]] == [second.slug, premier.slug]
    assert (ligne["format"], ligne["places"], ligne["departement"]) == (None, None, None)
    assert (ligne["en_ligne"], ligne["lieu"]) == (True, "En ligne")
    assert lire(client, langue="en")["tournois"][0]["lieu"] == "Online"
    assert commune["format"] == {"participants": "teams", "titulaires": 5}
    assert commune["places"] is None


def test_langue(client: Client) -> None:
    tournoi(slug="traduit", nom_fr="Coupe", nom_en="Cup", lieu_fr="Salle des fêtes", lieu_en="Village hall")
    tournoi("2026-10-21", slug="incomplet", nom_fr="Ligue", nom_en="League", lieu_fr="Salle des fêtes")

    traduit, incomplet = lire(client, langue="en")["tournois"]

    assert (traduit["langue"], traduit["nom"], traduit["lieu"]) == ("en", "Cup", "Village hall")
    assert (incomplet["langue"], incomplet["nom"], incomplet["lieu"]) == ("fr", "Ligue", "Salle des fêtes")
    assert client.get("/api/v1/tournois", {"langue": "de"}).status_code == 400


@pytest.mark.parametrize(
    ("instant", "ouverture", "servie"),
    [
        ("2026-10-06T12:00Z", "2026-10-07", "2026-10-07"),
        ("2026-10-06T12:00Z", "2026-10-06", None),
        ("2026-10-06T12:00Z", "2026-10-05", None),
        # Il est déjà le 7 au Bénin
        ("2026-10-06T23:30Z", "2026-10-07", None),
    ],
)
def test_ouverture_a_venir_seulement(
    client: Client, maintenant: Fixer, instant: str, ouverture: str, servie: str | None
) -> None:
    maintenant(instant)
    tournoi(ouverture_inscriptions=date.fromisoformat(ouverture))

    assert lire(client)["tournois"][0]["ouverture"] == servie


def test_liste_par_defaut(client: Client) -> None:
    tournoi("2026-10-08", slug="proche", statut=Tournoi.Statut.INSCRIPTIONS_OUVERTES)
    tournoi("2026-10-09", slug="en-cours", statut=Tournoi.Statut.EN_COURS)
    tournoi(slug="brouillon", statut=Tournoi.Statut.BROUILLON)
    tournoi(slug="termine", statut=Tournoi.Statut.TERMINE)
    tournoi(slug="annule", statut=Tournoi.Statut.ANNULE)

    reponse = lire(client)

    assert slugs(reponse) == ["en-cours", "proche"]
    assert [ligne["statut"] for ligne in reponse["tournois"]] == ["en-cours", "a-venir"]
    assert (reponse["total"], reponse["base"]) == (2, 3)


@pytest.mark.parametrize(
    ("demandee", "servie", "nombre"),
    [("", 1, 20), ("2", 2, 1), ("0", 1, 20), ("abc", 1, 20), ("999", 2, 1), ("9" * 30, 2, 1)],
)
def test_pagination(client: Client, demandee: str, servie: int, nombre: int) -> None:
    for _ in range(21):
        tournoi()

    reponse = lire(client, page=demandee)

    assert (reponse["page"], len(reponse["tournois"])) == (servie, nombre)
    assert (reponse["total"], reponse["base"], reponse["par_page"]) == (21, 21, 20)


def test_base_vide(client: Client) -> None:
    reponse = lire(client)

    assert (reponse["base"], reponse["total"], reponse["page"], reponse["tournois"]) == (0, 0, 1, [])


def test_parametres_inconnus_ignores(client: Client) -> None:
    tournoi()

    assert lire(client, x="1", y="\x00") == lire(client)


def peupler(nombre: int) -> None:
    for _ in range(nombre):
        epreuve = creer_epreuve(debut=date(2026, 10, 20), fin=date(2026, 10, 21), lieu_accueil=creer_lieu())
        creer_inscription(epreuve)


def requetes(client: Client, **parametres: Any) -> int:
    with CaptureQueriesContext(connection) as capture:
        lire(client, **parametres)
    return len(capture)


def test_requetes_constantes(client: Client) -> None:
    peupler(1)
    reference = requetes(client)

    peupler(20)

    assert requetes(client) == reference
    assert requetes(client, page="2") == reference


@pytest.mark.django_db(transaction=True)
def test_instantane(client: Client) -> None:
    tournoi(slug="avant")

    def ajouter() -> None:
        tournoi(slug="pendant")

    reponse = lire_pendant(client, "tournois", "tournois_tournoijeu", ajouter)

    assert (slugs(reponse), reponse["total"], reponse["base"]) == (["avant"], 1, 1)
    assert Tournoi.objects.count() == 2


def test_etat(client: Client) -> None:
    etat = client.get("/api/v1/etats/tournois")

    assert (etat.status_code, etat.content) == (204, b"")
    assert client.post("/api/v1/etats/tournois").status_code == 405
    assert client.post("/api/v1/tournois").status_code == 405
    for reponse in (etat, client.get("/api/v1/tournois")):
        assert "no-store" in reponse.headers["Cache-Control"]
