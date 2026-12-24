import logging
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime, timedelta

import pytest
from celery.schedules import crontab
from django.conf import settings
from django.db import connection, transaction

from apps.contact import tasks
from apps.contact.models import Message
from apps.contact.services import purger
from apps.contact.tests.fabriques import message
from apps.courriel.models import EnvoiCourriel
from apps.courriel.services import envoyer_courriel
from config import celery_app

pytestmark = pytest.mark.django_db

MAINTENANT = datetime(2026, 12, 24, 3, 30, tzinfo=UTC)
UNE_SECONDE = timedelta(seconds=1)
IL_Y_A_UN_AN = MAINTENANT.replace(year=2025)
IL_Y_A_DEUX_ANS = MAINTENANT.replace(year=2024)


@pytest.mark.parametrize(
    ("objet", "recu_le", "purge"),
    [
        ("general", IL_Y_A_UN_AN + UNE_SECONDE, False),
        ("general", IL_Y_A_UN_AN, True),
        ("signalement", IL_Y_A_UN_AN, False),
        ("signalement", IL_Y_A_DEUX_ANS + UNE_SECONDE, False),
        ("signalement", IL_Y_A_DEUX_ANS, True),
    ],
)
def test_la_purge_respecte_les_deux_durees(objet: str, recu_le: datetime, purge: bool) -> None:
    message(objet=objet, recu_le=recu_le)

    assert purger(MAINTENANT) == int(purge)
    assert Message.objects.exists() is not purge


def test_la_purge_supprime_les_lignes_du_journal_du_message() -> None:
    ancien = message(recu_le=IL_Y_A_UN_AN)
    recent = message(recu_le=MAINTENANT)
    autre = envoyer_courriel("autre@fbse.test", "bienvenue", "Bienvenue", "Bonjour")
    # Quel que soit son état
    EnvoiCourriel.objects.filter(pk=ancien.envois.first().pk).update(etat=EnvoiCourriel.Etat.ENVOYE)  # type: ignore[union-attr]
    attendus = {autre.pk, *recent.envois.values_list("pk", flat=True)}

    assert purger(MAINTENANT) == 1

    assert set(EnvoiCourriel.objects.values_list("pk", flat=True)) == attendus
    assert list(Message.objects.values_list("pk", flat=True)) == [recent.pk]


@pytest.mark.parametrize(
    ("recu_le", "purge"),
    [(datetime(2027, 2, 28, 12, 0, tzinfo=UTC), True), (datetime(2027, 2, 28, 12, 0, 1, tzinfo=UTC), False)],
)
def test_la_purge_depuis_un_29_fevrier(recu_le: datetime, purge: bool) -> None:
    message(recu_le=recu_le)

    assert purger(datetime(2028, 2, 29, 12, 0, tzinfo=UTC)) == int(purge)


def test_sans_date_donnee_la_purge_part_de_maintenant(caplog: pytest.LogCaptureFixture) -> None:
    message(recu_le=datetime(2000, 1, 1, tzinfo=UTC), nom="NomMarqueur")
    message()

    with caplog.at_level(logging.INFO):
        assert tasks.purger_messages() == 1

    assert [r.getMessage() for r in caplog.records if r.name == "apps.contact.services"] == [
        "Messages de contact purgés : 1"
    ]
    assert "Marqueur" not in caplog.text


@pytest.mark.django_db(transaction=True)
def test_deux_purges_simultanees_ne_se_genent_pas() -> None:
    message(recu_le=IL_Y_A_UN_AN)

    def purger_a_cote() -> int:
        try:
            return purger(MAINTENANT)
        finally:
            connection.close()

    with transaction.atomic():
        # Une première purge tient la ligne
        Message.objects.select_for_update().get()
        with ThreadPoolExecutor(1) as fils:
            assert fils.submit(purger_a_cote).result(timeout=10) == 0

    assert purger(MAINTENANT) == 1


def test_la_purge_est_planifiee_chaque_jour() -> None:
    entree = settings.CELERY_BEAT_SCHEDULE["contact-purge"]

    celery_app.loader.import_default_modules()

    assert entree["task"] in celery_app.tasks
    assert entree["schedule"] == crontab(hour=3, minute=30)
