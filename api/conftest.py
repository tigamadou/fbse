import pytest
from django.conf import settings
from django.db import connection

from garde_fou import verifier_base_de_test


@pytest.fixture(scope="session")
def django_db_modify_db_settings() -> None:
    """Exécutée par pytest-django juste avant la création de la base de test."""
    verifier_base_de_test(connection.creation._get_test_db_name(), settings.AGENT_LOT)
