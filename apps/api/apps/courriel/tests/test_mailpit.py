import json
import os
import urllib.request
import uuid

import pytest
from django.conf import settings as reglages
from pytest_django import Settings

from apps.courriel.services import envoyer_courriel
from apps.courriel.tasks import envoyer


@pytest.mark.django_db
def test_message_marque_avec_le_lot(settings: Settings) -> None:
    serveur = os.environ["EMAIL_HOST"]
    settings.MAILERS = {
        "default": {
            "BACKEND": "django.core.mail.backends.smtp.EmailBackend",
            "OPTIONS": {"host": serveur, "port": int(os.environ["EMAIL_PORT"])},
        }
    }
    sujet = f"essai-{uuid.uuid4()}"

    envoyer(envoyer_courriel("a@fbse.test", "essai", sujet, "Bonjour").pk)

    marque = f"lot-{reglages.AGENT_LOT or 'principal'}"
    adresse = f"http://{serveur}:8025/api/v1/search?query=tag:{marque}%20subject:{sujet}"
    with urllib.request.urlopen(adresse, timeout=5) as reponse:
        messages = json.load(reponse)["messages"]
    assert [m["Subject"] for m in messages] == [sujet]
