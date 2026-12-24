from datetime import date
from typing import Any

import pytest
from django.conf import settings
from pytest_django import DjangoCaptureOnCommitCallbacks

from apps.noyau.stockage import client_s3
from apps.textes.fichiers import DocumentRefuse
from apps.textes.models import Document
from apps.textes.services import DonneesDocument, enregistrer_document
from apps.textes.tests.fabriques import classeur, creer_document, pdf

pytestmark = pytest.mark.django_db


def objets(prefixe: str = "") -> list[str]:
    pages = (
        client_s3().get_paginator("list_objects_v2").paginate(Bucket=settings.AWS_STORAGE_BUCKET_NAME, Prefix=prefixe)
    )
    return sorted(objet["Key"] for page in pages for objet in page.get("Contents", []))


def donnees(**champs: Any) -> DonneesDocument:
    defauts: dict[str, Any] = {"famille": "statuts", "titre_fr": "Statuts", "adopte_le": date(2026, 3, 14)}
    return DonneesDocument(**(defauts | champs))


def original(document: Document) -> bytes:
    with Document.objects.get(pk=document.pk).fichier.open("rb") as fichier:
        return bytes(fichier.read())


@pytest.mark.parametrize(("contenu", "format", "suffixe"), [(pdf(), "PDF", ".pdf"), (classeur(), "XLSX", ".xlsx")])
def test_enregistre_en_brouillon_avec_original_prive(contenu: bytes, format: str, suffixe: str) -> None:
    publics = objets("public/textes/")

    document = enregistrer_document(donnees(titre_fr="  Statuts  ", titre_en=" Bylaws "), contenu)

    relu = Document.objects.get(pk=document.pk)
    assert (relu.publie, relu.cle_publique, relu.format, relu.taille) == (False, "", format, len(contenu))
    assert (relu.titre_fr, relu.titre_en, relu.langue_fichier, relu.ordre) == ("Statuts", "Bylaws", "fr", 0)
    assert relu.fichier.name.startswith("textes/originaux/")
    assert relu.fichier.name.endswith(suffixe)
    assert str(relu) == "Statuts"
    assert original(relu) == contenu
    assert objets(f"prive/{relu.fichier.name}") == [f"prive/{relu.fichier.name}"]
    assert objets("public/textes/") == publics


REFUS: list[tuple[dict[str, Any], bytes | None]] = [
    ({"titre_fr": "  "}, pdf()),
    ({"titre_fr": "a" * 161}, pdf()),
    ({"titre_en": "a" * 161}, pdf()),
    ({"titre_fr": "<b>Statuts</b>"}, pdf()),
    ({"version": "1" * 21}, pdf()),
    ({"famille": "divers"}, pdf()),
    ({"langue_fichier": "de"}, pdf()),
    ({"ordre": -1}, pdf()),
    ({"ordre": 32768}, pdf()),
    ({}, None),
    ({}, b"pas un PDF"),
]
MOTIFS = [
    "titre-vide",
    "titre-161",
    "titre-en-161",
    "balise",
    "version-21",
    "famille",
    "langue",
    "ordre-negatif",
    "ordre-demesure",
    "sans-contenu",
    "contenu-refuse",
]


@pytest.mark.parametrize(("champs", "contenu"), REFUS, ids=MOTIFS)
def test_refus_n_ecrit_rien(champs: dict[str, Any], contenu: bytes | None) -> None:
    avant = objets()

    with pytest.raises(DocumentRefuse) as refus:
        enregistrer_document(donnees(**champs), contenu)

    assert str(refus.value)
    assert not Document.objects.exists()
    assert objets() == avant


@pytest.mark.parametrize(
    ("champs", "contenu"), [({"titre_fr": ""}, pdf(b"neuf")), ({"titre_fr": "Neuf"}, b"pas un PDF")]
)
def test_refus_ne_modifie_pas_le_document(champs: dict[str, Any], contenu: bytes) -> None:
    document = creer_document()
    avant = Document.objects.filter(pk=document.pk).values().get()
    fichiers = objets()

    with pytest.raises(DocumentRefuse):
        enregistrer_document(donnees(**champs), contenu, document)

    assert Document.objects.filter(pk=document.pk).values().get() == avant
    assert document.titre_fr == avant["titre_fr"]
    assert objets() == fichiers


@pytest.mark.parametrize(
    ("saisie", "version"), [("v2.0", "2.0"), (" V 3 ", "3"), ("v.1.2", "1.2"), ("2.0", "2.0"), ("vote", "vote")]
)
def test_version_sans_v(saisie: str, version: str) -> None:
    assert creer_document(version=saisie).version == version


def test_modifier_sans_contenu_garde_le_fichier() -> None:
    contenu = classeur()
    document = creer_document(contenu=contenu)
    nom = document.fichier.name

    enregistrer_document(donnees(titre_fr="Nouveau titre"), document=document)

    relu = Document.objects.get(pk=document.pk)
    assert (relu.titre_fr, relu.fichier.name, relu.format) == ("Nouveau titre", nom, "XLSX")
    assert original(relu) == contenu


def test_remplacer_supprime_l_ancien_original(
    django_capture_on_commit_callbacks: DjangoCaptureOnCommitCallbacks,
) -> None:
    document = creer_document()
    ancien = document.fichier.name

    with django_capture_on_commit_callbacks(execute=True):
        enregistrer_document(donnees(), classeur(), document)

    relu = Document.objects.get(pk=document.pk)
    assert relu.fichier.name != ancien
    assert (relu.format, relu.taille) == ("XLSX", len(original(relu)))
    assert objets(f"prive/{ancien}") == []
