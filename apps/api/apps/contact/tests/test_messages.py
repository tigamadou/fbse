import re
from collections.abc import Iterator
from datetime import UTC, datetime

import pytest
from django.db import IntegrityError

from apps.contact import services
from apps.contact.models import Message
from apps.contact.services import ALPHABET_REFERENCE, generer_reference
from apps.contact.tests.fabriques import message

pytestmark = pytest.mark.django_db


def tirages(monkeypatch: pytest.MonkeyPatch, lettres: Iterator[str]) -> None:
    monkeypatch.setattr(services.secrets, "choice", lambda _: next(lettres))


def test_le_message_est_enregistre_avec_la_date_de_l_accord() -> None:
    recu_le = datetime(2026, 12, 24, 10, 0, tzinfo=UTC)

    enregistre = message(objet="presse", recu_le=recu_le)

    enregistre.refresh_from_db()
    assert (enregistre.objet, enregistre.media, enregistre.langue) == ("presse", "Journal de test", "fr")
    assert (enregistre.accord_le, enregistre.recu_le) == (recu_le, recu_le)


def test_sans_date_donnee_la_reception_est_maintenant() -> None:
    avant = datetime.now(UTC)

    enregistre = message()

    assert avant <= enregistre.recu_le <= datetime.now(UTC)


def test_la_reference_porte_l_annee_et_le_mois_locaux() -> None:
    reference = generer_reference(datetime(2026, 12, 31, 23, 30, tzinfo=UTC))

    assert re.fullmatch(f"FBSE-2701-[{ALPHABET_REFERENCE}]{{6}}", reference)
    assert not set(ALPHABET_REFERENCE) & set("0O1IL")


def test_une_reference_deja_prise_est_retiree(monkeypatch: pytest.MonkeyPatch) -> None:
    tirages(monkeypatch, iter("A" * 12 + "B" * 6))
    recu_le = datetime(2026, 12, 24, tzinfo=UTC)

    premier, second = message(recu_le=recu_le), message(recu_le=recu_le)

    assert (premier.reference, second.reference) == ("FBSE-2612-AAAAAA", "FBSE-2612-BBBBBB")


def test_apres_cinq_references_prises_l_erreur_remonte(monkeypatch: pytest.MonkeyPatch) -> None:
    tirages(monkeypatch, iter("A" * 36))
    message()

    with pytest.raises(IntegrityError):
        message()

    assert Message.objects.count() == 1
