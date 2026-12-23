from collections.abc import Iterator

import pytest
from django.conf import settings
from django.db import connection

from garde_fou import verifier_base_de_test


@pytest.fixture(scope="session")
def django_db_modify_db_settings() -> None:
    """Exécutée par pytest-django juste avant la création de la base de test."""
    nom_base = connection.creation._get_test_db_name()  # type: ignore[attr-defined]
    verifier_base_de_test(nom_base, settings.AGENT_LOT)


@pytest.fixture(scope="session", autouse=True)
def bucket_de_test() -> Iterator[None]:
    """Aucun test n'écrit dans le bucket de développement."""
    from apps.noyau.stockage import client_s3, preparer_bucket

    settings.AWS_STORAGE_BUCKET_NAME += "-test"
    preparer_bucket()
    yield
    client, bucket = client_s3(), settings.AWS_STORAGE_BUCKET_NAME
    for page in client.get_paginator("list_objects_v2").paginate(Bucket=bucket):
        for objet in page.get("Contents", []):
            client.delete_object(Bucket=bucket, Key=objet["Key"])
