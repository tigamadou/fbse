import pytest
from django.test import Client

from apps.contact.courriels import adresse_de_l_objet
from apps.contact.demo import charger
from apps.contact.models import Coordonnees, Destinataire, Objet, Question

pytestmark = pytest.mark.django_db


def test_la_demo_est_relancable() -> None:
    charger()
    charger()

    assert (Coordonnees.objects.count(), Question.objects.count(), Destinataire.objects.count()) == (1, 5, 7)
    assert set(Destinataire.objects.values_list("objet", flat=True)) == {"", *Objet.values} - {"general"}
    assert adresse_de_l_objet("referencement") == "referencement@fbse.test"


def test_la_demo_est_bilingue_et_sans_whatsapp(client: Client) -> None:
    charger()

    contenu = client.get("/api/v1/contact?langue=en").json()

    assert contenu["coordonnees"]["langue"] == "en"
    assert contenu["coordonnees"]["whatsapp"] == ""
    assert [q["langue"] for q in contenu["questions"]] == ["en"] * 5
    assert contenu["questions"][0] == {
        "question": "How much does it cost to enter a tournament?",
        "reponse": "Nothing. FBSE services are free.",
        "langue": "en",
    }
