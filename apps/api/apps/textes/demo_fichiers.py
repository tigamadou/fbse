"""Fichiers de démonstration fabriqués par le code : aucun binaire versionné, aucun texte officiel inventé."""

import io
import zipfile
from xml.sax.saxutils import escape

MENTION = "Document de démonstration"
OFFICE = "application/vnd.openxmlformats-officedocument"
ESPACE_PAQUET = "http://schemas.openxmlformats.org/package/2006"
ESPACE_RELATIONS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
ESPACE_CLASSEUR = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
ENTETE_XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'


def _chaine_pdf(texte: str) -> bytes:
    for caractere in ("\\", "(", ")"):
        texte = texte.replace(caractere, f"\\{caractere}")
    return b"(" + texte.encode("cp1252") + b")"


def pdf_demo(titre: str) -> bytes:
    """Une page A4 portant la mention et le titre."""
    lignes = b"".join(
        [
            b"BT /F1 18 Tf 60 760 Td ",
            _chaine_pdf(MENTION),
            b" Tj 0 -32 Td /F1 12 Tf ",
            _chaine_pdf(titre),
            b" Tj ET",
        ]
    )
    objets = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] "
        b"/Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
        b"<< /Length %d >>\nstream\n%s\nendstream" % (len(lignes), lignes),
    ]
    contenu = bytearray(b"%PDF-1.7\n")
    decalages = []
    for numero, objet in enumerate(objets, start=1):
        decalages.append(len(contenu))
        contenu += b"%d 0 obj\n%s\nendobj\n" % (numero, objet)
    table = len(contenu)
    contenu += b"xref\n0 %d\n0000000000 65535 f \n" % (len(objets) + 1)
    contenu += b"".join(b"%010d 00000 n \n" % decalage for decalage in decalages)
    contenu += b"trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n" % (len(objets) + 1, table)
    return bytes(contenu)


def _relation(nature: str, cible: str) -> str:
    return (
        f'{ENTETE_XML}<Relationships xmlns="{ESPACE_PAQUET}/relationships">'
        f'<Relationship Id="rId1" Type="{ESPACE_RELATIONS}/{nature}" Target="{cible}"/></Relationships>'
    )


def xlsx_demo(titre: str) -> bytes:
    """Une feuille de deux cellules : la mention et le titre."""
    cellules = "".join(
        f'<row r="{rang}"><c r="A{rang}" t="inlineStr"><is><t>{escape(texte)}</t></is></c></row>'
        for rang, texte in enumerate((MENTION, titre), start=1)
    )
    entrees = {
        "[Content_Types].xml": (
            f'{ENTETE_XML}<Types xmlns="{ESPACE_PAQUET}/content-types">'
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            '<Default Extension="xml" ContentType="application/xml"/>'
            f'<Override PartName="/xl/workbook.xml" ContentType="{OFFICE}.spreadsheetml.sheet.main+xml"/>'
            f'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="{OFFICE}.spreadsheetml.worksheet+xml"/>'
            "</Types>"
        ),
        "_rels/.rels": _relation("officeDocument", "xl/workbook.xml"),
        "xl/workbook.xml": (
            f'{ENTETE_XML}<workbook xmlns="{ESPACE_CLASSEUR}" xmlns:r="{ESPACE_RELATIONS}">'
            '<sheets><sheet name="Démonstration" sheetId="1" r:id="rId1"/></sheets></workbook>'
        ),
        "xl/_rels/workbook.xml.rels": _relation("worksheet", "worksheets/sheet1.xml"),
        "xl/worksheets/sheet1.xml": (
            f'{ENTETE_XML}<worksheet xmlns="{ESPACE_CLASSEUR}"><sheetData>{cellules}</sheetData></worksheet>'
        ),
    }
    tampon = io.BytesIO()
    with zipfile.ZipFile(tampon, "w", zipfile.ZIP_DEFLATED) as classeur:
        for nom, xml in entrees.items():
            classeur.writestr(nom, xml)
    return tampon.getvalue()
