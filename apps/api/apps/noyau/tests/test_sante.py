import pytest
from django.conf import settings as reglages
from django.test import Client
from pytest_django import Settings


@pytest.mark.django_db
def test_sante_ok(client: Client) -> None:
    reponse = client.get("/api/v1/sante")

    assert reponse.status_code == 200
    assert reponse.json()["statut"] == "ok"
    assert reponse.json()["services"]["base"] is True
    assert reponse.json()["services"]["cache"] is True


@pytest.mark.django_db
def test_sante_degradee_si_le_cache_tombe(client: Client, settings: Settings) -> None:
    settings.CACHES = {
        "default": {"BACKEND": "django.core.cache.backends.redis.RedisCache", "LOCATION": "redis://127.0.0.1:1/0"}
    }

    reponse = client.get("/api/v1/sante")

    assert reponse.status_code == 503
    assert reponse.json()["statut"] == "degrade"
    assert reponse.json()["services"]["cache"] is False
    assert reponse.json()["services"]["base"] is True


@pytest.mark.django_db
def test_pas_d_admin_django(client: Client) -> None:
    assert client.get("/admin/").status_code == 404
    assert "django.contrib.admin" not in reglages.INSTALLED_APPS
