import pytest
from django.db import OperationalError, connection
from django.test import Client

from apps.contact.tests.fabriques import coordonnees, question

pytestmark = pytest.mark.django_db


def test_sans_contenu_les_coordonnees_sont_nulles_et_les_questions_vides(client: Client) -> None:
    reponse = client.get("/api/v1/contact")

    assert reponse.status_code == 200
    assert reponse.json() == {"coordonnees": None, "questions": []}
    assert "no-store" in reponse["Cache-Control"]


def test_les_coordonnees_suivent_la_langue(client: Client) -> None:
    coordonnees()

    servies = client.get("/api/v1/contact?langue=en").json()["coordonnees"]

    assert servies == {
        "siege": "Test headquarters",
        "courriel": "bureau@fbse.test",
        "telephone": "+229 01 00 00 00 00",
        "whatsapp": "",
        "horaires": "Mon–Fri",
        "langue": "en",
        "latitude": None,
        "longitude": None,
    }

    coordonnees(horaires_en="")
    servies = client.get("/api/v1/contact?langue=en").json()["coordonnees"]

    assert (servies["siege"], servies["horaires"], servies["langue"]) == ("Siège de test", "Lun.–ven.", "fr")


def test_un_champ_non_renseigne_sort_vide(client: Client) -> None:
    coordonnees()

    servies = client.get("/api/v1/contact").json()["coordonnees"]

    assert servies["whatsapp"] == ""
    assert servies["latitude"] is None


def test_la_position_du_siege_est_servie(client: Client) -> None:
    coordonnees(latitude=6.37, longitude=2.39)

    servies = client.get("/api/v1/contact").json()["coordonnees"]

    assert (servies["latitude"], servies["longitude"]) == (6.37, 2.39)


def test_les_questions_publiees_dans_l_ordre_choisi(client: Client) -> None:
    question(question_fr="Deuxième", ordre=2)
    question(question_fr="Cachée", ordre=0, publiee=False)
    question(question_fr="Première", ordre=1, question_en="First", reponse_en="Nothing.")

    servies = client.get("/api/v1/contact?langue=en").json()["questions"]

    assert servies == [
        {"question": "First", "reponse": "Nothing.", "langue": "en"},
        {"question": "Deuxième", "reponse": "Rien.", "langue": "fr"},
    ]


def test_une_langue_inconnue_est_refusee(client: Client) -> None:
    assert client.get("/api/v1/contact?langue=de").status_code == 400


def test_la_route_d_etat_repond_204_sans_corps(client: Client) -> None:
    reponse = client.get("/api/v1/etats/contact")

    assert reponse.status_code == 204
    assert reponse.content == b""
    assert client.post("/api/v1/etats/contact").status_code == 405


def test_etat_base_en_panne() -> None:
    def panne(*_: object) -> None:
        raise OperationalError("base indisponible")

    with connection.execute_wrapper(panne):
        reponse = Client(raise_request_exception=False).get("/api/v1/etats/contact")

    # Le proxy du site en fait un 503
    assert reponse.status_code == 500
