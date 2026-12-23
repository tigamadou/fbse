import pytest
from django.test import Client

pytestmark = pytest.mark.django_db


def test_pas_de_cache(client: Client) -> None:
    assert "no-store" in client.get("/api/v1/accueil")["Cache-Control"]
