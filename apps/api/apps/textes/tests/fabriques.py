import io
import zipfile
from collections.abc import Mapping
from datetime import date
from itertools import count
from typing import Any

from apps.textes.models import Document
from apps.textes.services import DonneesDocument, enregistrer_document, publier

TYPE_XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"


_numeros = count(1)


def creer_document(*, publie: bool = False, contenu: bytes | None = None, **champs: Any) -> Document:
    defauts: dict[str, Any] = {
        "famille": "statuts",
        "titre_fr": f"Document {next(_numeros)}",
        "adopte_le": date(2026, 3, 14),
    }
    document = enregistrer_document(DonneesDocument(**(defauts | champs)), pdf() if contenu is None else contenu)
    return publier(document) if publie else document


def pdf(corps: bytes = b"") -> bytes:
    return b"%PDF-1.7\n" + corps + b"\nstartxref\n0\n%%EOF\n"


def types_xml(principal: str = TYPE_XLSX) -> bytes:
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Default Extension="xml" ContentType="application/xml"/>'
        f'<Override PartName="/xl/workbook.xml" ContentType="{principal}"/>'
        "</Types>"
    ).encode()


def archive(entrees: Mapping[str, bytes], compression: int = zipfile.ZIP_DEFLATED) -> bytes:
    tampon = io.BytesIO()
    with zipfile.ZipFile(tampon, "w", compression) as zip_:
        for nom, contenu in entrees.items():
            zip_.writestr(nom, contenu)
    return tampon.getvalue()


def classeur(entrees: Mapping[str, bytes] | None = None, *, principal: str = TYPE_XLSX) -> bytes:
    obligatoires = {"[Content_Types].xml": types_xml(principal), "xl/workbook.xml": b"<workbook/>"}
    return archive(obligatoires | dict(entrees or {}))
