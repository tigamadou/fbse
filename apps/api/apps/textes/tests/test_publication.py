import os
import urllib.error
import urllib.request
from contextlib import suppress
from dataclasses import replace
from datetime import date
from email.message import Message
from typing import Any

import pytest
from botocore.exceptions import ClientError
from django.conf import settings
from django.db import transaction
from pytest_django import DjangoCaptureOnCommitCallbacks, Settings

from apps.textes.models import Document
from apps.textes.services import DonneesDocument, enregistrer_document, publier, retirer
from apps.textes.stockage import nom_public
from apps.textes.tests.fabriques import classeur, creer_document, pdf

pytestmark = pytest.mark.django_db

DONNEES = DonneesDocument(famille="statuts", titre_fr="Statuts de la FBSE", version="2.0", adopte_le=date(2026, 3, 14))
COUPEE = (403, 404)


def lire(cle: str) -> tuple[int, Message, bytes]:
    """Lecture anonyme de l'objet public, comme par le proxy."""
    url = f"{os.environ['S3_ENDPOINT']}/{settings.AWS_STORAGE_BUCKET_NAME}/public/{cle}"
    try:
        with urllib.request.urlopen(url, timeout=5) as reponse:
            return int(reponse.status), reponse.headers, reponse.read()
    except urllib.error.HTTPError as erreur:
        with erreur:
            return erreur.code, erreur.headers, b""


def code_http(adresse: str) -> int:
    assert adresse.startswith("/media/textes/")
    return lire(adresse.removeprefix("/media/"))[0]


def publie(contenu: bytes | None = None) -> Document:
    return publier(enregistrer_document(DONNEES, contenu or pdf()))


def relu(document: Document) -> Document:
    return Document.objects.get(pk=document.pk)


@pytest.mark.parametrize(
    ("titre", "version", "format", "nom"),
    [
        ("Statuts de la FBSE", "2.0", "PDF", "fbse-statuts-v2-0.pdf"),
        ("Annexe 1 — Tekken 8", "3.0", "PDF", "fbse-annexe-1-tekken-8-v3-0.pdf"),
        ("Rapport financier 2025", "", "XLSX", "fbse-rapport-financier-2025.xlsx"),
        ("Charte de l’arbitre", "", "PDF", "fbse-charte-de-l-arbitre.pdf"),
        ("Charte de l'arbitre", "", "PDF", "fbse-charte-de-l-arbitre.pdf"),
        ("Statuts de FBSE", "", "PDF", "fbse-statuts.pdf"),
        ("Œuvres et æquo", "2 bis", "PDF", "fbse-oeuvres-et-aequo-v2-bis.pdf"),
        ("FBSE", "", "PDF", "fbse-document.pdf"),
        ("—", "...", "PDF", "fbse-document.pdf"),
    ],
)
def test_nom_public(titre: str, version: str, format: Any, nom: str) -> None:
    assert nom_public(titre, version, format) == nom


def test_nom_public_borne() -> None:
    assert len(nom_public("a" * 160, "", "PDF")) <= 90


@pytest.mark.parametrize(
    ("contenu", "nom", "type_mime"),
    [
        (pdf(), "fbse-statuts-v2-0.pdf", "application/pdf"),
        (classeur(), "fbse-statuts-v2-0.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"),
    ],
    ids=["pdf", "xlsx"],
)
def test_en_tetes_de_telechargement(contenu: bytes, nom: str, type_mime: str) -> None:
    document = publie(contenu)

    statut, en_tetes, corps = lire(document.cle_publique)

    assert document.publie
    assert document.adresse == f"/media/{document.cle_publique}"
    assert document.adresse.endswith(f"/{nom}")
    assert (statut, corps) == (200, contenu)
    assert en_tetes["Content-Disposition"] == f'attachment; filename="{nom}"'
    assert en_tetes["Content-Type"] == type_mime


def test_publier_deux_fois_garde_l_adresse() -> None:
    document = publie()
    adresse = document.adresse

    assert publier(document).adresse == adresse
    assert relu(document).adresse == adresse


def test_retirer_coupe_l_adresse() -> None:
    document = publie()
    adresse = document.adresse
    assert code_http(adresse) == 200

    retirer(document)

    assert code_http(adresse) in COUPEE
    assert (relu(document).publie, relu(document).adresse) == (False, "")
    with relu(document).fichier.open("rb") as original:
        assert original.read() == pdf()


def test_retirer_un_brouillon_ne_fait_rien() -> None:
    document = creer_document()

    assert retirer(document).adresse == ""
    assert not relu(document).publie


def test_retrait_impossible_ne_pretend_pas_retirer(settings: Settings) -> None:
    document = publie()
    # Le stockage refuse la suppression
    settings.AWS_S3_SECRET_ACCESS_KEY = "mauvaise-cle"

    with pytest.raises(ClientError):
        retirer(document)

    assert relu(document).publie
    assert code_http(relu(document).adresse) == 200


def test_un_objet_perime_ne_laisse_rien_en_ligne(
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    document = creer_document()
    perime = relu(document)
    adresse = publier(document).adresse

    # Lu avant la publication : ni la modification ni une seconde publication ne doivent perdre la clé
    with django_capture_on_commit_callbacks(execute=True):
        enregistrer_document(replace(DONNEES, ordre=1), document=perime)
    assert publier(perime).publie
    retirer(perime)

    assert code_http(adresse) in COUPEE


def test_republier_donne_une_nouvelle_adresse() -> None:
    document = publie()
    ancienne = document.adresse

    publier(retirer(document))

    assert document.adresse != ancienne
    assert code_http(document.adresse) == 200
    assert code_http(ancienne) in COUPEE


def test_remplacer_coupe_l_ancienne_adresse(
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    document = publie()
    ancienne = document.adresse
    nouveau = pdf(b"seconde version")

    with django_capture_on_commit_callbacks(execute=True):
        enregistrer_document(DONNEES, nouveau, document)

    assert relu(document).adresse != ancienne
    assert lire(relu(document).cle_publique)[2] == nouveau
    assert code_http(ancienne) in COUPEE


@pytest.mark.parametrize("champs", [{"titre_fr": "Statuts révisés"}, {"version": "2.1"}], ids=["titre", "version"])
def test_changer_le_titre_ou_la_version_renomme(
    champs: dict[str, Any], django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks
) -> None:
    document = publie()
    ancienne = document.adresse

    with django_capture_on_commit_callbacks(execute=True):
        enregistrer_document(replace(DONNEES, **champs), document=document)

    nom = nom_public(document.titre_fr, document.version, "PDF")
    statut, en_tetes, corps = lire(relu(document).cle_publique)
    assert (statut, corps) == (200, pdf())
    assert en_tetes["Content-Disposition"] == f'attachment; filename="{nom}"'
    assert code_http(ancienne) in COUPEE


def test_changer_la_date_ou_l_ordre_garde_l_adresse(
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    document = publie()
    adresse = document.adresse

    with django_capture_on_commit_callbacks(execute=True):
        enregistrer_document(replace(DONNEES, adopte_le=date(2026, 5, 1), ordre=3), document=document)

    assert relu(document).adresse == adresse
    assert code_http(adresse) == 200


def test_remplacement_annule_garde_l_ancienne_adresse(
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    document = publie()
    adresse = document.adresse

    with django_capture_on_commit_callbacks(execute=True), suppress(RuntimeError), transaction.atomic():
        enregistrer_document(DONNEES, pdf(b"abandonne"), document)
        raise RuntimeError("abandon")

    assert relu(document).adresse == adresse
    assert code_http(adresse) == 200
