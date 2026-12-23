import os
import urllib.error
import urllib.request

import pytest
from botocore.exceptions import ClientError
from django.conf import settings as reglages
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage, storages
from django.core.management import call_command
from django.test import Client
from pytest_django import Settings

from apps.noyau.stockage import StockagePrive, StockagePublic, client_s3

# Comme un champ de modèle, FileField(storage=StockagePublic()) : créé avant toute fixture
STOCKAGE_DU_MODULE = StockagePublic()


def code_http(url: str) -> int:
    try:
        with urllib.request.urlopen(url, timeout=5) as reponse:
            return int(reponse.status)
    except urllib.error.HTTPError as erreur:
        with erreur:
            return erreur.code


def adresse_directe(chemin: str) -> str:
    return f"{os.environ['S3_ENDPOINT']}/{reglages.AWS_STORAGE_BUCKET_NAME}/{chemin}"


def test_les_tests_ecrivent_dans_un_bucket_a_part() -> None:
    assert f"{os.environ['S3_BUCKET']}--test" == reglages.AWS_STORAGE_BUCKET_NAME


def test_fichier_public_lisible_sans_identifiant() -> None:
    nom = StockagePublic().save("jeux/a.txt", ContentFile(b"public"))

    assert code_http(adresse_directe(f"public/{nom}")) == 200


def test_fichier_prive_refuse_sans_signature(settings: Settings) -> None:
    settings.S3_ENDPOINT_NAVIGATEUR = os.environ["S3_ENDPOINT"]
    stockage = StockagePrive()
    nom = stockage.save("preuves/a.txt", ContentFile("privé".encode()))

    assert code_http(adresse_directe(f"prive/{nom}")) == 403
    assert code_http(stockage.url(nom)) == 200


def test_url_privee_joignable_par_le_navigateur_et_limitee_dans_le_temps(settings: Settings) -> None:
    settings.S3_ENDPOINT_NAVIGATEUR = "http://fichiers.fbse.test"

    url = StockagePrive().url("preuves/a.txt")

    assert url.startswith(f"http://fichiers.fbse.test/{reglages.AWS_STORAGE_BUCKET_NAME}/prive/preuves/a.txt?")
    assert "X-Amz-Expires=300" in url


def test_url_publique() -> None:
    assert StockagePublic().url("jeux/a.png") == "/media/jeux/a.png"
    assert StockagePublic().url("jeux/été 1.png") == "/media/jeux/%C3%A9t%C3%A9%201.png"


def test_le_stockage_par_defaut_est_prive() -> None:
    assert isinstance(storages["default"], StockagePrive)
    assert isinstance(storages["public"], StockagePublic)
    assert "X-Amz-Signature" in default_storage.url("a.txt")


def test_deux_fichiers_de_meme_nom_ne_s_ecrasent_pas() -> None:
    stockage = StockagePublic()
    premier = stockage.save("jeux/b.txt", ContentFile(b"1"))
    second = stockage.save("jeux/b.txt", ContentFile(b"2"))

    assert premier != second
    with stockage.open(premier) as fichier:
        assert fichier.read() == b"1"


def test_preparer_stockage_peut_etre_relancee(settings: Settings) -> None:
    settings.AWS_STORAGE_BUCKET_NAME += "-neuf"
    client = client_s3()
    try:
        call_command("preparer_stockage")
        call_command("preparer_stockage")
        client.head_bucket(Bucket=settings.AWS_STORAGE_BUCKET_NAME)
    finally:
        client.delete_bucket(Bucket=settings.AWS_STORAGE_BUCKET_NAME)


@pytest.mark.django_db
def test_sante_signale_le_stockage(client: Client, settings: Settings) -> None:
    assert client.get("/api/v1/sante").json()["services"]["stockage"] is True

    settings.AWS_STORAGE_BUCKET_NAME = "bucket-absent"
    reponse = client.get("/api/v1/sante")

    assert reponse.status_code == 503
    assert reponse.json()["services"]["stockage"] is False


def test_preparer_stockage_signale_un_bucket_impossible(settings: Settings) -> None:
    settings.AWS_STORAGE_BUCKET_NAME = "Nom_Interdit"

    with pytest.raises(ClientError):
        call_command("preparer_stockage")


def test_un_stockage_cree_au_chargement_du_module_vise_aussi_le_bucket_de_test() -> None:
    assert STOCKAGE_DU_MODULE.bucket_name == reglages.AWS_STORAGE_BUCKET_NAME
