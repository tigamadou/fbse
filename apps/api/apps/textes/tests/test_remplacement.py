"""Après un remplacement, les deux anciens fichiers sont supprimés : l'échec d'une suppression n'arrête pas l'autre."""

import logging
from datetime import date

import pytest
from django.core.files.storage import default_storage, storages
from django.db import transaction
from pytest_django import DjangoCaptureOnCommitCallbacks, Settings

from apps.textes.models import Document
from apps.textes.services import DonneesDocument, enregistrer_document, publier
from apps.textes.tests.test_publication import code_http

DONNEES = DonneesDocument(famille="statuts", titre_fr="Statuts", adopte_le=date(2026, 3, 14))
AVANT = b"%PDF-1.7\navant\nstartxref\n0\n%%EOF\n"
APRES = b"%PDF-1.7\napres\nstartxref\n0\n%%EOF\n"


def publie() -> Document:
    return publier(enregistrer_document(DONNEES, AVANT))


@pytest.mark.django_db
def test_la_copie_publique_est_supprimee_avant_l_original(
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    document = publie()
    adresse, original = document.adresse, document.fichier.name

    with django_capture_on_commit_callbacks() as suppressions:
        enregistrer_document(DONNEES, APRES, document)
    suppressions[0]()

    assert code_http(adresse) in (403, 404)
    assert default_storage.exists(original)


@pytest.mark.django_db(transaction=True)
def test_copie_publique_restee_en_ligne_signalee(settings: Settings, caplog: pytest.LogCaptureFixture) -> None:
    document = publie()
    adresse, cle, original = document.adresse, document.cle_publique, document.fichier.name

    with transaction.atomic():
        enregistrer_document(DONNEES, APRES, document)
        # Le stockage public refusera la suppression qui suit la validation
        settings.AWS_S3_SECRET_ACCESS_KEY = "mauvaise-cle"

    erreurs = [ligne for ligne in caplog.records if ligne.levelno >= logging.ERROR]
    assert [(ligne.name, ligne.exc_info) for ligne in erreurs] == [("apps.textes.services", None)]
    assert cle in erreurs[0].getMessage()
    assert code_http(adresse) == 200
    assert not default_storage.exists(original)


@pytest.mark.django_db(transaction=True)
def test_original_impossible_a_supprimer_la_copie_publique_tombe(monkeypatch: pytest.MonkeyPatch) -> None:
    document = publie()
    adresse = document.adresse

    with transaction.atomic():
        enregistrer_document(DONNEES, APRES, document)
        # Un nom de bucket que le client refuse : la suppression de l'original échouera. Posé sur le stockage lui-même,
        # pas sur « default_storage », que monkeypatch ne saurait pas rétablir
        monkeypatch.setattr(storages["default"], "bucket_name", "bucket interdit !")
        monkeypatch.setattr(storages["default"], "_bucket", None)

    assert code_http(adresse) in (403, 404)
    assert Document.objects.get(pk=document.pk).adresse != adresse
