"""Essais numérotés et reprise des e-mails restés en attente ou en échec."""

import logging
from collections.abc import Callable
from datetime import datetime, timedelta

import pytest
from celery.exceptions import Retry
from django.core import mail
from django.db import connection
from django.utils import timezone
from pytest_django import DjangoCaptureOnCommitCallbacks

from apps.courriel.models import EnvoiCourriel
from apps.courriel.services import envoyer_courriel
from apps.courriel.tasks import envoyer, reprendre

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
    assert trace.getMessage() == f"E-mail {envoi.pk} impossible à envoyer (ValueError)"


def test_erreur_inattendue_journalisee_sans_son_contenu(
    essais: Essais, monkeypatch: pytest.MonkeyPatch, caplog: pytest.LogCaptureFixture
) -> None:
    def echouer(*_: object, **__: object) -> int:
        raise RuntimeError("valeur refusée : temoin-7f3a")

    monkeypatch.setattr(mail.EmailMultiAlternatives, "send", echouer)
    envoi = demander()

    with pytest.raises(Retry):
        envoyer(envoi.pk, 0)

    envoi.refresh_from_db()
    assert "temoin-7f3a" in envoi.erreur
    assert caplog.records
    assert "temoin-7f3a" not in caplog.text
    assert all(r.exc_info is None for r in caplog.records)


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


def test_echec_persistant_abandonne_apres_trois_jours(smtp_en_panne: None, caplog: pytest.LogCaptureFixture) -> None:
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


# Reprise périodique


@pytest.fixture
def repasser(django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks) -> Callable[[], int]:
    """Un passage de la reprise, publications comprises."""

    def passer() -> int:
        with django_capture_on_commit_callbacks(execute=True):
            return reprendre()

    return passer


def il_y_a(minutes: int) -> datetime:
    """Date relative à maintenant ; une valeur négative désigne l'avenir."""
    return timezone.now() - timedelta(minutes=minutes)


def echec_persistant(prevu_le: datetime | None) -> EnvoiCourriel:
    envoi = demander(persistant=True)
    regler(envoi, etat=EnvoiCourriel.Etat.ECHEC, tentatives=5, essai_prevu_le=prevu_le)
    return envoi


def test_publication_perdue_reprise_une_seule_fois(repasser: Callable[[], int]) -> None:
    envoi = demander()
    regler(envoi, essai_prevu_le=il_y_a(6))

    assert repasser() == 1
    assert len(mail.outbox) == 1
    assert repasser() == 0
    assert len(mail.outbox) == 1


@pytest.mark.parametrize("minutes", [4, -4])
def test_essai_programme_laisse_a_la_file(repasser: Callable[[], int], minutes: int) -> None:
    regler(demander(), essai_prevu_le=il_y_a(minutes))

    assert repasser() == 0
    assert mail.outbox == []


def test_ligne_sans_date_reprise(repasser: Callable[[], int]) -> None:
    regler(demander(), essai_prevu_le=None)

    assert repasser() == 1
    assert len(mail.outbox) == 1


def test_reprise_et_publication_tardive_un_seul_essai(
    smtp_en_panne: None,
    essais: Essais,
    repasser: Callable[[], int],
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    with django_capture_on_commit_callbacks() as tardives:
        envoi = demander()
    regler(envoi, essai_prevu_le=il_y_a(6))

    assert repasser() == 1
    tardives[0]()

    envoi.refresh_from_db()
    assert envoi.tentatives == 1
    assert len(essais) == 1


def test_echec_persistant_relance_quand_l_heure_est_venue(repasser: Callable[[], int]) -> None:
    envoi = echec_persistant(il_y_a(1))

    assert repasser() == 1

    envoi.refresh_from_db()
    assert envoi.etat == EnvoiCourriel.Etat.ENVOYE
    assert len(mail.outbox) == 1


def test_echec_persistant_attend_son_heure(repasser: Callable[[], int]) -> None:
    echec_persistant(il_y_a(-30))

    assert repasser() == 0
    assert mail.outbox == []


def test_echec_persistant_relance_sans_succes(smtp_en_panne: None, repasser: Callable[[], int]) -> None:
    envoi = echec_persistant(il_y_a(1))

    avant = timezone.now()
    assert repasser() == 1
    apres = timezone.now()

    envoi.refresh_from_db()
    assert (envoi.etat, envoi.tentatives) == (EnvoiCourriel.Etat.ECHEC, 6)
    assert envoi.essai_prevu_le is not None
    assert avant + timedelta(hours=1) <= envoi.essai_prevu_le <= apres + timedelta(hours=1)


def test_echec_ordinaire_jamais_repris(repasser: Callable[[], int]) -> None:
    regler(demander(), etat=EnvoiCourriel.Etat.ECHEC, tentatives=5, essai_prevu_le=il_y_a(60))

    assert repasser() == 0


@pytest.mark.parametrize("etat", [EnvoiCourriel.Etat.ENVOYE, EnvoiCourriel.Etat.ECHEC])
def test_envoye_et_abandonne_jamais_repris(repasser: Callable[[], int], etat: str) -> None:
    regler(demander(persistant=True), etat=etat, essai_prevu_le=None)

    assert repasser() == 0


@pytest.mark.django_db(transaction=True)
def test_ligne_verrouillee_par_un_autre_worker_ignoree() -> None:
    envoi = demander()
    # La publication de la demande a déjà eu lieu (transaction validée) : on repart d'une ligne en attente
    regler(envoi, etat=EnvoiCourriel.Etat.EN_ATTENTE, essai_prevu_le=il_y_a(6))
    mail.outbox.clear()
    autre = connection.copy()
    try:
        autre.set_autocommit(False)
        with autre.cursor() as curseur:
            curseur.execute(
                f"SELECT id FROM {EnvoiCourriel._meta.db_table} WHERE id = %s FOR UPDATE",
                [envoi.pk],
            )
        with connection.cursor() as curseur:
            # Un verrou attendu fait échouer le test au lieu de le bloquer
            curseur.execute("SET lock_timeout = '2s'")

        assert reprendre() == 0
        assert mail.outbox == []
    finally:
        autre.rollback()
        autre.close()
        with connection.cursor() as curseur:
            curseur.execute("RESET lock_timeout")


def test_publication_en_echec_n_arrete_pas_la_reprise(
    repasser: Callable[[], int], monkeypatch: pytest.MonkeyPatch
) -> None:
    premier, second = demander(), demander()
    for envoi in (premier, second):
        regler(envoi, essai_prevu_le=il_y_a(6))
    publier = envoyer.delay

    def file_coupee_pour_le_premier(envoi_id: int, essai: int) -> None:
        if envoi_id == premier.pk:
            raise OSError("file injoignable")
        publier(envoi_id, essai)

    with monkeypatch.context() as panne:
        panne.setattr(envoyer, "delay", file_coupee_pour_le_premier)
        assert repasser() == 2

    premier.refresh_from_db()
    second.refresh_from_db()
    assert (premier.etat, premier.tentatives) == (EnvoiCourriel.Etat.EN_ATTENTE, 0)
    assert second.etat == EnvoiCourriel.Etat.ENVOYE

    # La ligne perdue est reprise au passage qui suit la marge
    assert repasser() == 0
    regler(premier, essai_prevu_le=il_y_a(6))
    assert repasser() == 1
    premier.refresh_from_db()
    assert premier.etat == EnvoiCourriel.Etat.ENVOYE
