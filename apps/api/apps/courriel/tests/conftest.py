from collections.abc import Iterator

import pytest
from pytest_django import Settings

from config import celery_app


@pytest.fixture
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
