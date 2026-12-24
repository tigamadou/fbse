import pytest

from apps.contact.models import Coordonnees, Destinataire, Question
from apps.contact.services import ContactRefuse, enregistrer_question, regler_destinataire
from apps.contact.tests.fabriques import coordonnees, question

pytestmark = pytest.mark.django_db


def test_un_second_enregistrement_remplace_les_coordonnees() -> None:
    coordonnees(whatsapp="+229 01 11 11 11 11")
    coordonnees(siege_fr="  Autre siège  ")

    enregistre = Coordonnees.objects.get()
    assert (enregistre.pk, enregistre.siege_fr, enregistre.whatsapp) == (1, "Autre siège", "")


@pytest.mark.parametrize(
    "champs",
    [
        {"siege_fr": "a" * 201},
        {"courriel": "pas-une-adresse"},
        {"telephone": "01 ABC"},
        {"whatsapp": "01-02"},
        {"latitude": 6.0},
        {"longitude": 2.0},
        {"latitude": 91.0, "longitude": 0.0},
        {"latitude": 0.0, "longitude": -181.0},
        {"latitude": float("nan"), "longitude": 0.0},
    ],
)
def test_coordonnees_refusees(champs: dict[str, object]) -> None:
    with pytest.raises(ContactRefuse):
        coordonnees(**champs)

    assert not Coordonnees.objects.exists()


@pytest.mark.parametrize("champs", [{"question_fr": "  "}, {"reponse_fr": ""}, {"reponse_fr": "a" * 1001}])
def test_question_refusee(champs: dict[str, object]) -> None:
    with pytest.raises(ContactRefuse):
        question(**champs)

    assert not Question.objects.exists()


def test_une_question_existante_est_reecrite_en_entier() -> None:
    perimee = question(question_en="How much?", reponse_en="Nothing.")

    enregistrer_question(question_fr="Où ?", reponse_fr="Ici.", question=perimee)

    enregistree = Question.objects.get()
    assert (enregistree.pk, enregistree.question_fr, enregistree.question_en) == (perimee.pk, "Où ?", "")


def test_une_question_supprimee_entre_temps_est_refusee() -> None:
    perimee = question()
    Question.objects.all().delete()

    with pytest.raises(ContactRefuse):
        enregistrer_question(question_fr="Où ?", reponse_fr="Ici.", question=perimee)

    assert not Question.objects.exists()


@pytest.mark.parametrize(("objet", "courriel"), [("inconnu", "a@fbse.test"), ("presse", "pas-une-adresse"), ("", "")])
def test_destinataire_refuse(objet: str, courriel: str) -> None:
    with pytest.raises(ContactRefuse):
        regler_destinataire(objet, courriel)

    assert not Destinataire.objects.exists()


def test_regler_deux_fois_un_destinataire_le_remplace() -> None:
    regler_destinataire("presse", "a@fbse.test")
    regler_destinataire("presse", "b@fbse.test")
    regler_destinataire("", "c@fbse.test")

    assert dict(Destinataire.objects.values_list("objet", "courriel")) == {
        "presse": "b@fbse.test",
        "": "c@fbse.test",
    }
