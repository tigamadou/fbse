from uuid import uuid4

import pytest
from pytest_django import Settings


@pytest.fixture
def compteurs_neufs(settings: Settings) -> None:
    """Préfixe de cache propre au test : les compteurs ne passent pas d'un test à l'autre, sans vider Redis."""
    settings.CACHES = {"default": {**settings.CACHES["default"], "KEY_PREFIX": uuid4().hex}}


@pytest.fixture
def redis_injoignable(settings: Settings) -> None:
    settings.CACHES = {"default": {**settings.CACHES["default"], "LOCATION": "redis://127.0.0.1:1"}}
