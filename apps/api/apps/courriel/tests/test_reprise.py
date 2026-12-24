"""Essais numérotés et reprise des e-mails restés en attente ou en échec."""

import logging
from datetime import timedelta

import pytest
from celery.exceptions import Retry
from django.core import mail
from django.utils import timezone

from apps.courriel.models import EnvoiCourriel
from apps.courriel.services import envoyer_courriel
from apps.courriel.tasks import envoyer

pytestmark = [pytest.mark.django_db, pytest.mark.usefixtures("file_immediate")]

# Ce que `noter` retient de chaque nouvelle tentative : (arguments, délai)
Essais = list[tuple[object, int]]


@pytest.fixture
def essais(monkeypatch: pytest.MonkeyPatch) -> Essais:
    """Remplace la nouvelle tentative de Celery : rien n'est rejoué, chaque demande est notée."""
    notes: Essais = []

    def noter(*, countdown: int, args: object = None, **_: object) -> Retry:
        notes.append((args, countdown))
        return Retry()

    monkeypatch.setattr(envoyer, "retry", noter)
    return notes


def demander(persistant: bool = False) -> EnvoiCourriel:
    """Une demande dont la publication n'est pas exécutée : les tests appellent la tâche eux-mêmes."""
    return envoyer_courriel("a@fbse.test", "essai", "Sujet", "Bonjour", persistant=persistant)


def regler(envoi: EnvoiCourriel, **champs: object) -> None:
    EnvoiCourriel.objects.filter(pk=envoi.pk).update(**champs)


def test_un_meme_essai_publie_deux_fois_ne_compte_qu_une_fois(smtp_en_panne: None, essais: Essais) -> None:
    envoi = demander()

    with pytest.raises(Retry):
        envoyer(envoi.pk, 0)
    envoyer(envoi.pk, 0)

    envoi.refresh_from_db()
    assert envoi.tentatives == 1
    assert len(essais) == 1


def test_essai_perime_n_envoie_rien() -> None:
    envoi = demander()
    regler(envoi, tentatives=2)

    envoyer(envoi.pk, 0)

    assert mail.outbox == []


def test_la_nouvelle_tentative_porte_son_numero_et_sa_date(smtp_en_panne: None, essais: Essais) -> None:
    envoi = demander()

    avant = timezone.now()
    with pytest.raises(Retry):
        envoyer(envoi.pk, 0)
    apres = timezone.now()

    envoi.refresh_from_db()
    assert essais == [((envoi.pk, 1), 30)]
    assert envoi.essai_prevu_le is not None
    delai = timedelta(seconds=30)
    assert avant + delai <= envoi.essai_prevu_le <= apres + delai


def test_message_impossible_compte_comme_essai(essais: Essais, caplog: pytest.LogCaptureFixture) -> None:
    envoi = EnvoiCourriel.objects.create(destinataire="a@fbse.test", type_message="essai", sujet="a\nb")

    with pytest.raises(Retry):
        envoyer(envoi.pk, 0)

    envoi.refresh_from_db()
    assert envoi.tentatives == 1
    assert envoi.erreur != ""
    [trace] = [r for r in caplog.records if r.name == "apps.courriel.tasks"]
    assert trace.getMessage() == f"E-mail {envoi.pk} impossible à envoyer"


def test_echec_persistant_prevu_dans_une_heure(smtp_en_panne: None, caplog: pytest.LogCaptureFixture) -> None:
    envoi = demander(persistant=True)

    avant = timezone.now()
    envoyer.delay(envoi.pk)
    apres = timezone.now()

    envoi.refresh_from_db()
    assert (envoi.etat, envoi.tentatives) == (EnvoiCourriel.Etat.ECHEC, 5)
    assert envoi.essai_prevu_le is not None
    assert avant + timedelta(hours=1) <= envoi.essai_prevu_le <= apres + timedelta(hours=1)
    assert "abandonné" not in caplog.text


def test_echec_persistant_abandonne_apres_trois_jours(
    smtp_en_panne: None, caplog: pytest.LogCaptureFixture
) -> None:
    envoi = demander(persistant=True)
    regler(envoi, tentatives=5, cree_le=timezone.now() - timedelta(days=3) + timedelta(minutes=30))

    envoyer(envoi.pk, 5)

    envoi.refresh_from_db()
    assert envoi.etat == EnvoiCourriel.Etat.ECHEC
    assert envoi.essai_prevu_le is None
    [erreur] = [r for r in caplog.records if r.levelno == logging.ERROR]
    assert erreur.getMessage() == f"E-mail {envoi.pk} (essai) abandonné après 6 essais"


def test_echec_ordinaire_sans_suite(smtp_en_panne: None) -> None:
    envoi = demander()

    envoyer.delay(envoi.pk)

    envoi.refresh_from_db()
    assert envoi.etat == EnvoiCourriel.Etat.ECHEC
    assert envoi.essai_prevu_le is None


def test_envoye_plus_rien_de_prevu() -> None:
    envoi = demander()

    envoyer(envoi.pk, 0)

    envoi.refresh_from_db()
    assert envoi.etat == EnvoiCourriel.Etat.ENVOYE
    assert envoi.essai_prevu_le is None
