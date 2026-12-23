import pytest
from django.test import Client
from pytest_django import Settings

from apps.liens.contrat import Contenu, Texte
from apps.liens.services import creer_lien
from apps.liens.tests.conftest import Declarer

pytestmark = pytest.mark.django_db

ADRESSE = "/api/v1/liens/d/otk3"


@pytest.fixture(autouse=True)
def site(settings: Settings) -> None:
    settings.SITE_URL = "https://fbse.bj"


@pytest.fixture(autouse=True)
def liens() -> None:
    for code, cible in (("otk3", "open-national"), ("prive", "brouillon"), ("retire", "retire")):
        creer_lien("d", cible, code)


def test_lecture_en_francais_par_defaut(client: Client) -> None:
    reponse = client.get(ADRESSE)

    assert reponse.status_code == 200
    assert reponse.headers["Cache-Control"] == "no-store"
    assert reponse.json() == {
        "prefixe": "d",
        "code": "otk3",
        "adresse_courte": "https://fbse.bj/d/otk3",
        "page": "/demo/composants",
        "titre": "Open National Tekken 8 — Étape 3",
        "surtitre": "Tournoi · Tekken 8",
        "langue": "fr",
    }


def test_lecture_en_anglais(client: Client) -> None:
    corps = client.get(ADRESSE, {"langue": "en"}).json()

    assert (corps["titre"], corps["surtitre"], corps["langue"]) == (
        "Open National Tekken 8 — Stage 3",
        "Tournament · Tekken 8",
        "en",
    )


def test_langue_inconnue_sert_le_francais(client: Client) -> None:
    corps = client.get(ADRESSE, {"langue": "de"}).json()

    assert (corps["titre"], corps["langue"]) == ("Open National Tekken 8 — Étape 3", "fr")


def test_sans_anglais_sert_le_francais(client: Client, declarer: Declarer) -> None:
    declarer("t", contenu=Contenu(page="/tournois", fr=Texte(titre="Titre", surtitre="Sur-titre")))
    creer_lien("t", "1", "otk3")

    corps = client.get("/api/v1/liens/t/otk3", {"langue": "en"}).json()

    assert (corps["titre"], corps["surtitre"], corps["langue"]) == ("Titre", "Sur-titre", "fr")


def test_majuscules_dans_l_adresse(client: Client) -> None:
    corps = client.get("/api/v1/liens/D/OTK3").json()

    assert (corps["prefixe"], corps["code"], corps["adresse_courte"]) == ("d", "otk3", "https://fbse.bj/d/otk3")


@pytest.mark.parametrize("suite", ["", "/aller"])
def test_non_publie_repond_exactement_comme_inconnu(client: Client, suite: str) -> None:
    non_publie = client.get(f"/api/v1/liens/d/prive{suite}")
    inconnu = client.get(f"/api/v1/liens/d/zzzz{suite}")

    assert non_publie.status_code == inconnu.status_code == 404
    assert non_publie.content == inconnu.content
    assert non_publie.headers == inconnu.headers
    assert inconnu.headers["Cache-Control"] == "no-store"


def test_inconnu_404(client: Client) -> None:
    assert client.get("/api/v1/liens/d/zzzz").json() == {"detail": "introuvable"}


def test_contenu_supprime_410(client: Client) -> None:
    lecture = client.get("/api/v1/liens/d/retire")
    aller = client.get("/api/v1/liens/d/retire/aller")

    assert (lecture.status_code, lecture.json()) == (410, {"detail": "supprime"})
    assert (aller.status_code, aller.content) == (410, b"")
    assert lecture.headers["Cache-Control"] == aller.headers["Cache-Control"] == "no-store"


@pytest.mark.parametrize("accept", ["*/*", "text/html", "image/avif"])
def test_aller_redirige_en_302_vers_la_page(client: Client, accept: str) -> None:
    reponse = client.get(f"{ADRESSE}/aller", headers={"accept": accept})

    assert reponse.status_code == 302
    assert reponse.headers["Location"] == "/demo/composants"
    assert reponse.headers["Cache-Control"] == "no-store"


def test_aller_accepte_head(client: Client) -> None:
    assert client.head(f"{ADRESSE}/aller").status_code == 302


@pytest.mark.parametrize("chemin", ["k/tkc/wa", "d/otk3/wa"])
def test_la_troisieme_partie_repond_404(client: Client, chemin: str) -> None:
    reponse = client.get(f"/api/v1/liens/{chemin}/aller")

    assert (reponse.status_code, reponse.content) == (404, b"")
    assert reponse.headers["Cache-Control"] == "no-store"


@pytest.mark.parametrize("suite", ["", "/aller"])
def test_d_en_production_404(client: Client, settings: Settings, suite: str) -> None:
    settings.FBSE_ENV = "production"

    assert client.get(f"{ADRESSE}{suite}").status_code == 404


@pytest.mark.parametrize("chemin", ["d/otk3/aller", "d/otk3/wa/aller"])
def test_les_routes_du_proxy_refusent_un_post(chemin: str) -> None:
    reponse = Client(enforce_csrf_checks=True).post(f"/api/v1/liens/{chemin}")

    assert reponse.status_code == 405
    assert reponse.headers["Cache-Control"] == "no-store"
