"""Contrôle du contenu des documents déposés : PDF, ou classeur XLSX sans macro ni objet incorporé."""

import io
import zipfile
import zlib
from typing import Literal
from xml.etree import ElementTree

Format = Literal["PDF", "XLSX"]

TAILLE_MAX = 20 * 1024 * 1024
DECOMPRESSE_MAX = 100 * 1024 * 1024
ENTREES_MAX = 1000
TYPES_XML_MAX = 1024 * 1024

TYPES_XML = "[Content_Types].xml"
CLASSEUR = "xl/workbook.xml"
TYPE_CLASSEUR = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"
ESPACE_DES_TYPES = "{http://schemas.openxmlformats.org/package/2006/content-types}"
# Le type déclaré suit la pièce où qu'elle soit rangée ; les dossiers ne couvrent que les emplacements habituels
TYPES_INTERDITS = ("macroenabled", "vbaproject", "macrosheet", "activex", "oleobject", "dialogsheet")
DOSSIERS_INTERDITS = ("xl/macrosheets/", "xl/dialogsheets/", "xl/activex/", "xl/embeddings/")


class DocumentRefuse(Exception):
    """Document qui ne convient pas ; le message est affichable au rédacteur."""


class FichierRefuse(DocumentRefuse):
    pass


def verifier_fichier(contenu: bytes) -> Format:
    """Format reconnu au contenu seul, jamais à un nom de fichier ; tout le reste est refusé."""
    if len(contenu) > TAILLE_MAX:
        raise FichierRefuse("Le fichier dépasse 20 Mo.")
    if contenu.startswith((b"%PDF-1.", b"%PDF-2.")):
        fin = contenu[-1024:]
        if b"startxref" in fin and b"%%EOF" in fin:
            return "PDF"
        raise FichierRefuse("Ce PDF est incomplet ou abîmé.")
    if contenu.startswith(b"PK\x03\x04"):
        try:
            _verifier_classeur(contenu)
        # ValueError couvre les noms et le XML qui ne sont pas de l'UTF-8
        except (
            zipfile.BadZipFile,
            zlib.error,
            NotImplementedError,
            RuntimeError,
            ElementTree.ParseError,
            ValueError,
            EOFError,
        ) as erreur:
            raise FichierRefuse("Ce classeur est abîmé ou illisible.") from erreur
        return "XLSX"
    raise FichierRefuse("Seuls les fichiers PDF et XLSX sont acceptés.")


def _verifier_classeur(contenu: bytes) -> None:
    with zipfile.ZipFile(io.BytesIO(contenu)) as archive:
        entrees = archive.infolist()
        noms = [entree.filename.lower().lstrip("/") for entree in entrees]
        # Tout se juge sur la liste des entrées avant la moindre décompression
        _verifier_entrees(entrees, noms)
        if archive.testzip() is not None:
            raise FichierRefuse("Ce classeur est abîmé ou illisible.")
        if TYPES_XML not in archive.namelist() or CLASSEUR not in archive.namelist():
            raise FichierRefuse("Ce fichier n'est pas un classeur XLSX.")
        if archive.getinfo(TYPES_XML).file_size > TYPES_XML_MAX:
            raise FichierRefuse("Ce classeur est abîmé ou illisible.")
        _verifier_types(archive.read(TYPES_XML))


def _verifier_entrees(entrees: list[zipfile.ZipInfo], noms: list[str]) -> None:
    if len(entrees) > ENTREES_MAX or sum(entree.file_size for entree in entrees) > DECOMPRESSE_MAX:
        raise FichierRefuse("Ce classeur est trop volumineux une fois décompressé.")
    if any(entree.flag_bits & 1 for entree in entrees):
        raise FichierRefuse("Les classeurs chiffrés sont refusés.")
    if any(entree.compress_type not in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED) for entree in entrees):
        raise FichierRefuse("Ce classeur emploie une compression non acceptée.")
    if len(set(noms)) != len(noms):
        raise FichierRefuse("Ce classeur contient des noms en double.")
    if any(nom.endswith("vbaproject.bin") or nom.startswith(DOSSIERS_INTERDITS) for nom in noms):
        raise FichierRefuse("Les macros et les objets incorporés sont refusés.")


def _verifier_types(xml: bytes) -> None:
    # Lu comme de l'UTF-8, seul encodage accepté : un DOCTYPE ne peut pas se cacher derrière un autre
    texte = xml.decode("utf-8-sig")
    if "<!DOCTYPE" in texte:
        raise FichierRefuse("Ce classeur est abîmé ou illisible.")
    # Sans DOCTYPE, aucune entité à développer ni à aller chercher : le module standard suffit
    racine = ElementTree.fromstring(texte)  # noqa: S314
    if any(mot in element.get("ContentType", "").lower() for element in racine for mot in TYPES_INTERDITS):
        raise FichierRefuse("Les macros et les objets incorporés sont refusés.")
    principaux = [
        element.get("ContentType")
        for element in racine.iter(f"{ESPACE_DES_TYPES}Override")
        if element.get("PartName") == f"/{CLASSEUR}"
    ]
    if principaux != [TYPE_CLASSEUR]:
        raise FichierRefuse("Ce fichier n'est pas un classeur XLSX.")
