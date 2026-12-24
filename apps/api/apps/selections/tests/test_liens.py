import pytest
from django.test import Client

from apps.jeux.tests.fabriques import creer_jeu
from apps.liens.contrat import Indisponible
from apps.liens.services import creer_lien
from apps.selections.liens import trouver
from apps.selections.models import Selection
from apps.selections.services import publier, retirer
from apps.selections.tests.fabriques import creer_selection

pytestmark = pytest.mark.django_db


def publiee(categorie: str = "open") -> Selection:
    jeu = creer_jeu(nom="Tekken 8")
    selection = creer_selection(jeu=jeu, categorie=categorie, etat="brouillon", publiee_le=None, slug="tekken-8-open")
    return publier(selection, code="tk8")


def test_lien_publie_redirige(client: Client) -> None:
    publiee()

    reponse = client.get("/api/v1/liens/s/tk8/aller")

    assert (reponse.status_code, reponse["Location"]) == (302, "/selections/tekken-8-open")


def test_lien_retire_410(client: Client) -> None:
    retirer(publiee())

    assert client.get("/api/v1/liens/s/tk8/aller").status_code == 410


def test_lien_de_brouillon_404(client: Client) -> None:
    selection = creer_selection(etat="brouillon", publiee_le=None)
    creer_lien("s", str(selection.pk), "br1")

    assert client.get("/api/v1/liens/s/br1/aller").status_code == 404


@pytest.mark.parametrize(
    ("categorie", "fr", "en"),
    [("open", "Open", "Open"), ("feminin", "Féminin", "Women"), ("jeunes", "Jeunes", "Youth")],
)
def test_titre_dans_les_deux_langues(client: Client, categorie: str, fr: str, en: str) -> None:
    publiee(categorie)

    francais = client.get("/api/v1/liens/s/tk8").json()
    anglais = client.get("/api/v1/liens/s/tk8?langue=en").json()

    assert (francais["titre"], francais["surtitre"]) == (f"Tekken 8 — {fr}", "Sélection nationale")
    assert (anglais["titre"], anglais["surtitre"], anglais["langue"]) == (f"Tekken 8 — {en}", "National team", "en")


@pytest.mark.parametrize("cible", ["x", "²", "-1", "999999999", "9" * 30])
def test_cible_illisible_supprimee(cible: str) -> None:
    assert trouver(cible) is Indisponible.SUPPRIME
