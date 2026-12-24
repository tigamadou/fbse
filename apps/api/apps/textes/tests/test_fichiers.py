import io
import zipfile

import pytest

from apps.textes.fichiers import TAILLE_MAX, DocumentRefuse, FichierRefuse, verifier_fichier
from apps.textes.tests.fabriques import TYPE_XLSX, archive, classeur, pdf, types_xml

PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 64
TYPE_WORD = "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"
TYPE_MACRO = "application/vnd.ms-excel.sheet.macroEnabled.main+xml"


def avec_type_ailleurs(type_: str) -> bytes:
    """Classeur qui déclare ce type pour une pièce rangée hors des dossiers usuels."""
    declaration = f'<Override PartName="/xl/autre/piece.bin" ContentType="{type_}"/></Types>'.encode()
    return avec_types(types_xml().replace(b"</Types>", declaration))


def refuse(contenu: bytes) -> None:
    with pytest.raises(FichierRefuse) as refus:
        verifier_fichier(contenu)
    assert str(refus.value)
    assert isinstance(refus.value, DocumentRefuse)


def avec_types(types: bytes) -> bytes:
    return archive({"[Content_Types].xml": types, "xl/workbook.xml": b"<workbook/>"})


def test_pdf_et_classeur_reconnus() -> None:
    assert verifier_fichier(pdf()) == "PDF"
    assert verifier_fichier(pdf().replace(b"%PDF-1.7", b"%PDF-2.0")) == "PDF"
    assert verifier_fichier(classeur()) == "XLSX"


@pytest.mark.parametrize(
    "contenu",
    [
        b"",
        b"Un texte quelconque",
        b"<!doctype html><html><body>startxref %%EOF</body></html>",
        b"%PDF-1.7\nstartxref\n0\n",
        b"%PDF-1.7\n0\n%%EOF\n",
        b"\n" + pdf(),
        pdf() + b" " * 1024,
        PNG,
    ],
    ids=["vide", "texte", "html", "sans-eof", "sans-startxref", "octets-avant", "fin-trop-loin", "png"],
)
def test_faux_pdf_refuse(contenu: bytes) -> None:
    refuse(contenu)


def test_taille_limite() -> None:
    juste = pdf(b"0" * (TAILLE_MAX - len(pdf())))

    assert len(juste) == 20 * 1024 * 1024
    assert verifier_fichier(juste) == "PDF"
    refuse(pdf(b"0" * (TAILLE_MAX - len(pdf()) + 1)))


@pytest.mark.parametrize(
    "contenu",
    [
        archive({"lisez-moi.txt": b"bonjour"}),
        archive({"[Content_Types].xml": types_xml()}),
        archive({"xl/workbook.xml": b"<workbook/>"}),
        classeur(principal=TYPE_WORD),
        avec_types(types_xml().replace(b'PartName="/xl/workbook.xml"', b'PartName="/word/document.xml"')),
        b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1" + b"\x00" * 504,
        classeur()[:-30],
        avec_types(b"<Types"),
        avec_types(b'<!DOCTYPE Types [<!ENTITY a "b">]>' + types_xml().split(b"?>", 1)[1]),
        avec_types(("<!DOCTYPE Types>" + types_xml().decode().split("?>", 1)[1]).encode("utf-16")),
        avec_types(types_xml() + b" " * (1024 * 1024)),
    ],
    ids=[
        "zip-sans-classeur",
        "sans-workbook",
        "sans-types",
        "document-word",
        "sans-type-principal",
        "xls-ancien",
        "zip-tronque",
        "xml-illisible",
        "doctype",
        "doctype-utf-16",
        "xml-de-plus-d-un-mo",
    ],
)
def test_zip_quelconque_refuse(contenu: bytes) -> None:
    refuse(contenu)


@pytest.mark.parametrize(
    "contenu",
    [
        classeur(principal=TYPE_MACRO),
        classeur({"xl/vbaProject.bin": b"vba"}),
        classeur({"XL/VBAPROJECT.BIN": b"vba"}),
        classeur({"xl/macrosheets/sheet1.xml": b"<x/>"}),
        classeur({"xl/dialogsheets/sheet1.xml": b"<x/>"}),
        classeur({"xl/activeX/activeX1.xml": b"<x/>"}),
        classeur({"xl/embeddings/oleObject1.bin": b"ole"}),
        avec_types(
            types_xml().replace(
                b"</Types>", b'<Default Extension="bin" ContentType="application/vnd.ms-office.vbaProject"/></Types>'
            )
        ),
        avec_type_ailleurs("application/vnd.ms-office.activeX+xml"),
        avec_type_ailleurs("application/vnd.openxmlformats-officedocument.oleObject"),
        avec_type_ailleurs("application/vnd.openxmlformats-officedocument.spreadsheetml.dialogsheet+xml"),
        classeur({"/xl/activeX/activeX1.xml": b"<x/>"}),
        classeur({"/xl/embeddings/oleObject1.bin": b"ole"}),
    ],
    ids=[
        "xlsm-renomme",
        "vba",
        "vba-majuscules",
        "feuille-macro",
        "boite-de-dialogue",
        "activex",
        "objet",
        "type-vba",
        "type-activex-ailleurs",
        "type-ole-ailleurs",
        "type-dialogue-ailleurs",
        "activex-barre-initiale",
        "objet-barre-initiale",
    ],
)
def test_macros_refusees(contenu: bytes) -> None:
    refuse(contenu)


def test_classeur_au_type_exact_seulement() -> None:
    refuse(classeur(principal=TYPE_XLSX.upper()))


def test_bombe_refusee() -> None:
    tampon = io.BytesIO(classeur())
    with zipfile.ZipFile(tampon, "a", zipfile.ZIP_DEFLATED) as zip_, zip_.open("xl/grosse.bin", "w") as entree:
        for _ in range(101):
            entree.write(bytes(1024 * 1024))

    assert len(tampon.getvalue()) < 1024 * 1024
    refuse(tampon.getvalue())


def test_trop_d_entrees_refuse() -> None:
    # Avec les deux entrées obligatoires : 1 000 passent, 1 001 non
    assert verifier_fichier(classeur({f"xl/f{n}.xml": b"" for n in range(998)})) == "XLSX"
    refuse(classeur({f"xl/f{n}.xml": b"" for n in range(999)}))


def test_entree_abimee_refusee() -> None:
    contenu = archive({"[Content_Types].xml": types_xml(), "xl/workbook.xml": b"<workbook/>"}, zipfile.ZIP_STORED)

    assert verifier_fichier(contenu) == "XLSX"
    refuse(contenu.replace(b"<workbook/>", b"<workbooc/>"))


def test_entree_chiffree_ou_autre_compression_refusee() -> None:
    chiffre = bytearray(classeur())
    # Drapeaux : octet 6 de l'en-tête local, octet 8 de l'entrée du répertoire central
    chiffre[6] |= 1
    chiffre[chiffre.index(b"PK\x01\x02") + 8] |= 1
    tampon = io.BytesIO(classeur())
    with zipfile.ZipFile(tampon, "a") as zip_:
        zip_.writestr("xl/styles.xml", b"<x/>", compress_type=zipfile.ZIP_BZIP2)

    refuse(bytes(chiffre))
    refuse(tampon.getvalue())


def test_noms_en_double_refuses() -> None:
    refuse(classeur({"XL/Workbook.xml": b"<workbook/>"}))
    tampon = io.BytesIO(classeur())
    with zipfile.ZipFile(tampon, "a") as zip_, pytest.warns(UserWarning, match="Duplicate name"):
        zip_.writestr("xl/workbook.xml", b"<workbook/>")
    refuse(tampon.getvalue())


def test_nom_d_entree_illisible_refuse() -> None:
    # Nom annoncé en UTF-8 qui n'en est pas : zipfile lève alors autre chose que BadZipFile
    contenu = classeur({"xl/é.xml": b"<x/>"}).replace("é".encode(), b"\xff\xfe")

    refuse(contenu)
