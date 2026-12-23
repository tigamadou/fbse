"""Fichiers envoyés : un bucket S3, un préfixe lisible par tous et un préfixe privé."""

import json
from functools import cache
from typing import Any

import boto3
from botocore.config import Config
from botocore.exceptions import ClientError
from django.conf import settings
from django.utils.encoding import filepath_to_uri
from storages.backends.s3 import S3Storage

PREFIXE_PUBLIC = "public"
PREFIXE_PRIVE = "prive"
DUREE_URL_SIGNEE = 300  # secondes


@cache
def client_s3(adresse: str | None = None) -> Any:
    """Client S3 ; `adresse` remplace celle du réseau interne."""
    return boto3.client(
        "s3",
        endpoint_url=adresse or settings.AWS_S3_ENDPOINT_URL,
        aws_access_key_id=settings.AWS_S3_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_S3_SECRET_ACCESS_KEY,
        region_name=settings.AWS_S3_REGION_NAME,
        config=Config(
            signature_version="s3v4",
            s3={"addressing_style": "path"},
            connect_timeout=2,
            read_timeout=5,
            retries={"total_max_attempts": 1},
        ),
    )


class StockagePublic(S3Storage):  # type: ignore[misc]
    """Images et documents affichés sur le site, servis sous /media/ par le proxy."""

    location = PREFIXE_PUBLIC

    def url(self, name: str, *args: object, **kwargs: object) -> str:
        return f"/media/{filepath_to_uri(name)}"


class StockagePrive(S3Storage):  # type: ignore[misc]
    """Preuves, pièces et tout le reste : lisible seulement par une URL signée, valable quelques minutes."""

    location = PREFIXE_PRIVE

    def url(self, name: str, *args: object, **kwargs: object) -> str:
        # L'adresse fait partie de la signature : ce doit être celle que le navigateur appellera
        return str(
            client_s3(settings.S3_ENDPOINT_NAVIGATEUR).generate_presigned_url(
                "get_object",
                Params={"Bucket": self.bucket_name, "Key": f"{PREFIXE_PRIVE}/{name}"},
                ExpiresIn=DUREE_URL_SIGNEE,
            )
        )


def preparer_bucket() -> None:
    """Crée le bucket s'il manque et n'ouvre à la lecture que le préfixe public. Relançable."""
    client, bucket = client_s3(), settings.AWS_STORAGE_BUCKET_NAME
    try:
        client.create_bucket(Bucket=bucket)
    except ClientError as erreur:
        if erreur.response["Error"]["Code"] != "BucketAlreadyOwnedByYou":
            raise
    client.put_bucket_policy(
        Bucket=bucket,
        Policy=json.dumps(
            {
                "Version": "2012-10-17",
                "Statement": [
                    {
                        "Effect": "Allow",
                        "Principal": {"AWS": ["*"]},
                        "Action": ["s3:GetObject"],
                        "Resource": [f"arn:aws:s3:::{bucket}/{PREFIXE_PUBLIC}/*"],
                    }
                ],
            }
        ),
    )
