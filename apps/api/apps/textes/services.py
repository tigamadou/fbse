"""Seule porte d'écriture des documents officiels : tout est validé avant d'écrire."""

import logging
import re
import uuid
from dataclasses import dataclass
from datetime import date
from functools import partial
from typing import cast

from django.core.files.base import ContentFile
from django.db import models, transaction

from apps.actualites.blocs import ArticleRefuse, verifier_sans_balise
from apps.textes.fichiers import DocumentRefuse, Format, verifier_fichier
from apps.textes.models import Document, LangueFichier
from apps.textes.stockage import StockageTextes, nom_public

ORDRE_MAX = 32767
PREFIXE_DE_VERSION = re.compile(r"^[vV]\.?\s*(?=\d)")
journal = logging.getLogger(__name__)


@dataclass(frozen=True, kw_only=True)
class DonneesDocument:
    famille: str
    titre_fr: str
    adopte_le: date
    titre_en: str = ""
    version: str = ""
    ordre: int = 0
    langue_fichier: str = "fr"


def _texte_simple(nom: str, valeur: str) -> str:
    champ = cast("models.CharField[str, str]", Document._meta.get_field(nom))
    maximum = cast(int, champ.max_length)
    if len(valeur) > maximum:
        raise DocumentRefuse(f"{nom} : {maximum} caractères au plus")
    try:
        verifier_sans_balise(valeur)
    except ArticleRefuse as refus:
        raise DocumentRefuse(f"{nom} : {refus}") from refus
    return valeur


def _nom(document: Document) -> str:
    return nom_public(document.titre_fr, document.version, cast(Format, document.format))


def _verrouiller(document: Document) -> None:
    """Relit la ligne et la réserve jusqu'à la fin de la transaction.

    Sans cela, un objet périmé ou deux écritures à la fois laisseraient en ligne un fichier que rien ne désigne.
    """
    document.refresh_from_db(from_queryset=Document.objects.select_for_update())


def _mettre_en_ligne(document: Document) -> str:
    """Copie l'original sous une nouvelle clé publique, et la rend."""
    with document.fichier.storage.open(document.fichier.name, "rb") as original:
        contenu = original.read()
    return str(StockageTextes().save(f"textes/{uuid.uuid4().hex}/{_nom(document)}", ContentFile(contenu)))


def _supprimer_copie(cle: str) -> None:
    """Coupe une adresse remplacée. En cas d'échec, sa clé n'est plus qu'au journal : à supprimer à la main."""
    try:
        StockageTextes().delete(cle)
    except Exception:
        journal.error("Copie publique restée en ligne, à supprimer du stockage : %s", cle)


@transaction.atomic
def enregistrer_document(
    donnees: DonneesDocument, contenu: bytes | None = None, document: Document | None = None
) -> Document:
    """Crée le document, en brouillon, ou le modifie ; un nouveau contenu remplace l'original.

    Un refus ne change rien, ni en base ni au stockage.
    """
    if donnees.famille not in Document.Famille.values:
        raise DocumentRefuse("famille : famille inconnue")
    if donnees.langue_fichier not in LangueFichier.values:
        raise DocumentRefuse("langue_fichier : « fr » ou « en »")
    if not 0 <= donnees.ordre <= ORDRE_MAX:
        raise DocumentRefuse(f"ordre : de 0 à {ORDRE_MAX}")
    titre_fr = _texte_simple("titre_fr", donnees.titre_fr.strip())
    if not titre_fr:
        raise DocumentRefuse("titre_fr : obligatoire")
    titre_en = _texte_simple("titre_en", donnees.titre_en.strip())
    version = _texte_simple("version", PREFIXE_DE_VERSION.sub("", donnees.version.strip()))
    if document is None and contenu is None:
        raise DocumentRefuse("fichier : obligatoire")
    format = None if contenu is None else verifier_fichier(contenu)

    if document is None:
        document = Document()
    else:
        _verrouiller(document)
    document.famille, document.adopte_le, document.ordre = donnees.famille, donnees.adopte_le, donnees.ordre
    document.titre_fr, document.titre_en, document.version = titre_fr, titre_en, version
    document.langue_fichier = donnees.langue_fichier
    ancien = None
    if contenu is not None and format is not None:
        ancien, stockage = document.fichier.name, document.fichier.storage
        document.format, document.taille = format, len(contenu)
        document.fichier.save(f"{uuid.uuid4().hex}.{format.lower()}", ContentFile(contenu), save=False)
    cle = document.cle_publique
    if document.publie and (contenu is not None or not cle.endswith(f"/{_nom(document)}")):
        document.cle_publique = _mettre_en_ligne(document)
        # L'ancienne adresse ne tombe qu'une fois la nouvelle enregistrée
        transaction.on_commit(partial(_supprimer_copie, cle), robust=True)
    # Après la copie publique : c'est elle qu'il presse de couper
    if ancien:
        transaction.on_commit(partial(stockage.delete, ancien), robust=True)
    document.save()
    return document


@transaction.atomic
def publier(document: Document) -> Document:
    """Met le document en ligne ; déjà publié, rien ne change."""
    _verrouiller(document)
    if not document.publie:
        document.cle_publique = _mettre_en_ligne(document)
        document.publie = True
        document.save(update_fields=["publie", "cle_publique"])
    return document


@transaction.atomic
def retirer(document: Document) -> Document:
    """Coupe l'adresse tout de suite ; si le stockage refuse, le document reste publié."""
    _verrouiller(document)
    if document.publie:
        StockageTextes().delete(document.cle_publique)
        document.publie, document.cle_publique = False, ""
        document.save(update_fields=["publie", "cle_publique"])
    return document
