import io
import re
import zipfile
from collections import Counter

import pytest
from django.core.management import call_command

from apps.textes import demo, demo_fichiers
from apps.textes.fichiers import verifier_fichier
from apps.textes.models import Document

TITRE = "Annexe 1 — Tekken 8 (essai) \\ <&>"


def test_fichiers_fabriques() -> None:
    pdf = demo_fichiers.pdf_demo(TITRE)
    xlsx = demo_fichiers.xlsx_demo(TITRE)

    assert verifier_fichier(pdf) == "PDF"
    assert verifier_fichier(xlsx) == "XLSX"
    assert "Document de démonstration".encode("cp1252") in pdf
    assert "Annexe 1 — Tekken 8 \\(essai\\) \\\\ <&>".encode("cp1252") in pdf
    with zipfile.ZipFile(io.BytesIO(xlsx)) as classeur:
        feuille = classeur.read("xl/worksheets/sheet1.xml").decode()
    assert "Document de démonstration" in feuille
    assert "Annexe 1 — Tekken 8 (essai) \\ &lt;&amp;&gt;" in feuille


def test_table_xref_du_pdf() -> None:
    pdf = demo_fichiers.pdf_demo("Statuts")

    debut = int(pdf.split(b"startxref\n")[1].split(b"\n")[0])
    table = pdf[debut:]
    decalages = [int(valeur) for valeur in re.findall(rb"(\d{10}) 00000 n \n", table)]

    assert table.startswith(b"xref\n0 6\n0000000000 65535 f \n")
    assert len(decalages) == 5
    for numero, decalage in enumerate(decalages, start=1):
        assert pdf[decalage:].startswith(f"{numero} 0 obj\n".encode())


@pytest.mark.django_db
def test_charger() -> None:
    demo.charger()

    documents = list(Document.objects.all())
    assert len(documents) == 14
    assert all(document.publie and document.adresse for document in documents)
    assert Counter(document.famille for document in documents) == {
        "statuts": 2,
        "reglement-interieur": 1,
        "reglement-sportif": 4,
        "reglement-disciplinaire": 1,
        "politiques": 3,
        "assemblees": 3,
    }
    assert [d.titre_fr for d in documents if d.format == "XLSX"] == ["Rapport financier 2025"]
    assert [d.titre_fr for d in documents if not d.titre_en] == ["Compte-rendu AG élective — mars 2025"]
    statuts = Document.objects.get(titre_fr="Statuts de la FBSE")
    assert (statuts.version, str(statuts.adopte_le), statuts.ordre) == ("2.0", "2025-03-14", 1)
    assert statuts.adresse.endswith("/fbse-statuts-v2-0.pdf")


@pytest.mark.django_db
def test_charger_deux_fois() -> None:
    demo.charger()
    avant = {document.pk: document.adresse for document in Document.objects.all()}

    call_command("donnees_demo")

    assert {document.pk: document.adresse for document in Document.objects.all()} == avant
