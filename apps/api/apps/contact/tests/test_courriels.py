from collections.abc import Iterator
from datetime import UTC, datetime

import pytest
from django.core import mail
from django.db import transaction
from pytest_django import DjangoCaptureOnCommitCallbacks

from apps.contact import courriels
from apps.contact.models import Message
from apps.contact.services import regler_destinataire
from apps.contact.tests.fabriques import coordonnees, message
from apps.courriel.models import EnvoiCourriel
from apps.courriel.services import envoyer_courriel
from config import celery_app

pytestmark = pytest.mark.django_db

RECU_LE = datetime(2026, 12, 24, 10, 30, tzinfo=UTC)


@pytest.fixture(autouse=True)
def file_immediate() -> Iterator[None]:
    celery_app.conf.task_always_eager = True
    yield
    celery_app.conf.task_always_eager = False


@pytest.fixture
def expedier(django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks) -> object:
    def enregistrer(**champs: object) -> tuple[Message, mail.EmailMultiAlternatives, mail.EmailMultiAlternatives]:
        with django_capture_on_commit_callbacks(execute=True):
            recu = message(recu_le=RECU_LE, **champs)  # type: ignore[arg-type]
        federation, accuse = sorted(mail.outbox, key=lambda m: m.to == [recu.courriel])
        assert isinstance(federation, mail.EmailMultiAlternatives)
        assert isinstance(accuse, mail.EmailMultiAlternatives)
        return recu, federation, accuse

    return enregistrer


def test_un_message_envoie_un_e_mail_a_la_federation_et_un_accuse(expedier) -> None:  # type: ignore[no-untyped-def]
    recu, federation, accuse = expedier(objet="presse", media="Le Journal")

    assert federation.to == ["contact@fbse.bj"]
    assert federation.subject == f"[Contact] Presse — {recu.reference}"
    assert federation.body == (
        f"Référence : {recu.reference}\n"
        "Reçu le : 24/12/2026 11:30\n"
        "Objet : Presse\n"
        "Nom : Personne de test\n"
        "Adresse : personne@fbse.test\n"
        "Média : Le Journal\n"
        "Langue : fr\n"
        "\n"
        "Bonjour, ceci est un message de test."
    )
    assert federation.reply_to == ["personne@fbse.test"]
    assert accuse.to == ["personne@fbse.test"]
    assert accuse.subject == f"FBSE — votre message a bien été reçu ({recu.reference})"
    assert accuse.body == (
        "Bonjour,\n"
        f"Votre message a bien été reçu sous la référence {recu.reference}.\n"
        "Nous répondons sous cinq jours ouvrés.\n"
        "Fédération Béninoise des Sports Électroniques"
    )
    assert accuse.reply_to == []
    assert federation.alternatives == accuse.alternatives == []


def test_un_referencement_part_a_son_destinataire(expedier) -> None:  # type: ignore[no-untyped-def]
    regler_destinataire("referencement", "referencement@fbse.test")

    recu, federation, accuse = expedier(objet="referencement")

    assert federation.to == ["referencement@fbse.test"]
    assert federation.subject == f"[Contact] Référencer une communauté ou un lieu — {recu.reference}"
    assert "Objet : Référencer une communauté ou un lieu" in federation.body
    assert recu.message in federation.body
    assert federation.reply_to == [recu.courriel]
    assert accuse.to == [recu.courriel]


def test_sans_media_la_ligne_est_absente(expedier) -> None:  # type: ignore[no-untyped-def]
    _, federation, _ = expedier()

    assert "Média" not in federation.body


@pytest.mark.parametrize(
    ("lignes", "coordonnee", "attendu"),
    [
        ({"tournoi": "tournois@fbse.test", "": "defaut@fbse.test"}, "bureau@fbse.test", "tournois@fbse.test"),
        ({"": "defaut@fbse.test", "presse": "presse@fbse.test"}, "bureau@fbse.test", "defaut@fbse.test"),
        ({}, "bureau@fbse.test", "bureau@fbse.test"),
        ({}, "", "contact@fbse.bj"),
    ],
)
def test_le_destinataire_suit_l_objet_puis_les_replis(lignes: dict[str, str], coordonnee: str, attendu: str) -> None:
    for objet, courriel in lignes.items():
        regler_destinataire(objet, courriel)
    coordonnees(courriel=coordonnee)

    assert courriels.adresse_de_l_objet("tournoi") == attendu


def test_un_signalement_ne_transmet_que_la_reference_et_la_date(expedier) -> None:  # type: ignore[no-untyped-def]
    marqueurs = ["NomMarqueur", "adresse-marqueur", "TexteMarqueur", "PageMarqueur"]

    recu, federation, _ = expedier(
        objet="signalement",
        nom="NomMarqueur",
        courriel="adresse-marqueur@fbse.test",
        message="TexteMarqueur, assez long pour passer.",
        page_concernee="PageMarqueur",
    )

    assert federation.subject == f"Signalement — {recu.reference}"
    assert federation.body == f"Référence : {recu.reference}\nReçu le : 24/12/2026 11:30"
    assert federation.reply_to == []
    assert federation.alternatives == []
    for marqueur in marqueurs:
        assert marqueur not in federation.subject + federation.body


@pytest.mark.parametrize("langue", ["fr", "en"])
def test_l_accuse_d_un_signalement_n_emploie_pas_le_mot(expedier, langue: str) -> None:  # type: ignore[no-untyped-def]
    _, _, accuse = expedier(objet="signalement", langue=langue)

    texte = f"{accuse.subject}\n{accuse.body}".lower()
    assert "signalement" not in texte
    assert "report" not in texte


def test_l_accuse_ne_recopie_ni_le_nom_ni_le_message(expedier) -> None:  # type: ignore[no-untyped-def]
    _, _, accuse = expedier(nom="NomMarqueur", message="TexteMarqueur, assez long pour passer.")

    assert "Marqueur" not in accuse.subject + accuse.body


def test_l_accuse_part_dans_la_langue_de_l_envoi(expedier) -> None:  # type: ignore[no-untyped-def]
    recu, _, accuse = expedier(langue="en")

    assert accuse.subject == f"FBSE — your message has been received ({recu.reference})"
    assert accuse.body == (
        "Hello,\n"
        f"Your message has been received under reference {recu.reference}.\n"
        "We reply within five working days.\n"
        "Benin Esports Federation"
    )


def test_les_deux_envois_sont_lies_au_message_et_persistants(monkeypatch: pytest.MonkeyPatch) -> None:
    persistants: list[object] = []

    def noter(*args: str, **options: object) -> EnvoiCourriel:
        persistants.append(options.get("persistant"))
        return envoyer_courriel(*args, **options)  # type: ignore[arg-type]

    monkeypatch.setattr(courriels, "envoyer_courriel", noter)

    recu = message()

    assert persistants == [True, True]
    assert sorted(recu.envois.values_list("type_message", flat=True)) == ["contact_accuse", "contact_federation"]


def test_une_transaction_annulee_n_envoie_rien(
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    def action_qui_echoue() -> None:
        with transaction.atomic():
            message()
            raise RuntimeError("annulation")

    with django_capture_on_commit_callbacks(execute=True), pytest.raises(RuntimeError):
        action_qui_echoue()

    assert not Message.objects.exists()
    assert not EnvoiCourriel.objects.exists()
    assert mail.outbox == []
