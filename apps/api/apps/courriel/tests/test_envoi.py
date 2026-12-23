from collections.abc import Iterator

import pytest
from celery.exceptions import Retry
from django.core import mail
from django.db import transaction
from pytest_django import DjangoCaptureOnCommitCallbacks, Settings

from apps.courriel.models import EnvoiCourriel
from apps.courriel.services import envoyer_courriel
from apps.courriel.tasks import envoyer
from config import celery_app

pytestmark = pytest.mark.django_db


@pytest.fixture(autouse=True)
def file_immediate() -> Iterator[None]:
    """La tâche s'exécute dès sa publication, avec ses nouvelles tentatives, sans attendre."""
    celery_app.conf.task_always_eager = True
    yield
    celery_app.conf.task_always_eager = False


@pytest.fixture
def smtp_en_panne(settings: Settings) -> None:
    settings.MAILERS = {
        "default": {
            "BACKEND": "django.core.mail.backends.smtp.EmailBackend",
            "OPTIONS": {"host": "127.0.0.1", "port": 1},
        }
    }


def demander(sujet: str = "Bienvenue") -> EnvoiCourriel:
    return envoyer_courriel("a@fbse.test", "bienvenue", sujet, "Bonjour", "<p>Bonjour</p>")


def test_l_envoi_passe_par_la_file(django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks) -> None:
    with django_capture_on_commit_callbacks() as publications:
        envoi = demander()

    assert envoi.etat == EnvoiCourriel.Etat.EN_ATTENTE
    assert mail.outbox == []

    publications[0]()

    envoi.refresh_from_db()
    assert envoi.etat == EnvoiCourriel.Etat.ENVOYE
    assert envoi.envoye_le is not None
    [message] = mail.outbox
    assert isinstance(message, mail.EmailMultiAlternatives)
    assert message.to == ["a@fbse.test"]
    assert message.subject == "Bienvenue"
    assert message.body == "Bonjour"
    assert message.alternatives[0][0] == "<p>Bonjour</p>"


def test_transaction_annulee_rien_ne_part(django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks) -> None:
    def action_qui_echoue() -> None:
        with transaction.atomic():
            demander()
            raise RuntimeError("annulation")

    with django_capture_on_commit_callbacks(execute=True) as publications, pytest.raises(RuntimeError):
        action_qui_echoue()

    assert publications == []
    assert mail.outbox == []


def test_tache_rejouee_un_seul_envoi() -> None:
    envoi = demander()

    envoyer(envoi.pk)
    envoyer(envoi.pk)

    assert len(mail.outbox) == 1


def test_envoi_inconnu_ignore() -> None:
    envoyer(999)

    assert mail.outbox == []


def test_corps_efface_apres_envoi() -> None:
    envoi = demander()

    envoyer(envoi.pk)

    envoi.refresh_from_db()
    assert (envoi.texte, envoi.html) == ("", "")


def test_echec_definitif_est_journalise(smtp_en_panne: None) -> None:
    envoi = demander()

    envoyer.delay(envoi.pk)

    envoi.refresh_from_db()
    assert envoi.etat == EnvoiCourriel.Etat.ECHEC
    assert envoi.tentatives == 5
    assert "Connection refused" in envoi.erreur
    assert envoi.texte == "Bonjour"  # conservé : un renvoi reste possible


def test_entre_deux_tentatives_l_envoi_reste_en_attente(smtp_en_panne: None, monkeypatch: pytest.MonkeyPatch) -> None:
    delais: list[int] = []

    def noter(*, countdown: int, **_: object) -> Retry:
        delais.append(countdown)
        return Retry()

    monkeypatch.setattr(envoyer, "retry", noter)
    envoi = demander()

    with pytest.raises(Retry):
        envoyer(envoi.pk)

    envoi.refresh_from_db()
    assert envoi.etat == EnvoiCourriel.Etat.EN_ATTENTE
    assert envoi.tentatives == 1
    assert envoi.texte == "Bonjour"
    assert delais == [30]


@pytest.mark.parametrize("sujet", ["a\nBcc: x@y.z", "a\rb"])
def test_retour_a_la_ligne_dans_le_sujet(sujet: str) -> None:
    with pytest.raises(ValueError, match="sujet"):
        demander(sujet)

    assert not EnvoiCourriel.objects.exists()


def test_destinataire_invalide() -> None:
    with pytest.raises(ValueError, match="destinataire"):
        envoyer_courriel("pas-une-adresse", "bienvenue", "Bienvenue", "Bonjour")


def test_affichage() -> None:
    assert str(demander()) == "bienvenue → a@fbse.test (en attente)"
