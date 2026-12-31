import re
from datetime import date
from pathlib import Path
from typing import Any

import pytest
from django.core.management import call_command
from django.test import Client

from apps.legal import demo
from apps.legal.models import Version
from apps.legal.redaction import Texte, lire
from apps.legal.services import DonneesVersion, VersionRefusee, publier_texte
from apps.legal.tests.fabriques import donnees

pytestmark = pytest.mark.django_db

CONTENUS = Path(__file__).parent.parent / "contenus"


def forme(article: dict[str, Any]) -> tuple[object, ...]:
    """Ce que la traduction doit garder : blocs, nombre d'éléments, liens et passages en gras."""
    blocs = []
    for bloc in article["corps"]:
        riches = [bloc["texte"]] if bloc["type"] == "paragraphe" else bloc["elements"]
        segments = [segment for riche in riches for segment in riche]
        liens = [segment["lien"] for segment in segments if "lien" in segment]
        gras = sum(1 for segment in segments if segment.get("gras"))
        blocs.append((bloc["type"], len(riches), liens, gras))
    return article["cle"], blocs


@pytest.mark.parametrize(
    "suffixe", ["", "-0.2", "-0.3", "-0.4", "-0.5", "-0.6"], ids=["0.1", "0.2", "0.3", "0.4", "0.5", "0.6"]
)
def test_anglais_fidele_a_la_structure(suffixe: str) -> None:
    source_fr = (CONTENUS / f"fr{suffixe}.md").read_text(encoding="utf-8")
    source_en = (CONTENUS / f"en{suffixe}.md").read_text(encoding="utf-8")
    francais, anglais = lire(source_fr), lire(source_en)

    assert [[forme(article) for article in texte.articles] for texte in anglais] == [
        [forme(article) for article in texte.articles] for texte in francais
    ]
    # Le préambule du fichier français cite la mention : seuls les documents comptent
    documents = source_fr[source_fr.index("\n## ") :]
    manques = [
        len(re.findall(r"\[à\s+compléter\s*:", documents)),
        len(re.findall(r"\[to\s+be\s+completed:", source_en)),
    ]
    assert manques[0] == manques[1] > 0
    assert "à compléter" not in source_en


NOUVEAUX = ["confidentialite", "protection-des-mineurs"]


def textes(nom: str) -> list[Texte]:
    return lire((CONTENUS / f"{nom}.md").read_text(encoding="utf-8"))


def etat() -> list[tuple[str, str, date, bool, bool]]:
    return sorted((v.document, v.numero, v.mis_a_jour_le, v.publiee, v.provisoire) for v in Version.objects.all())


ANCIENNES = [(cle, "0.1", date(2026, 12, 24), True, True) for cle in Version.Cle.values]

# Les éditions d'avant la 0.6 : numéro, date, suffixe des fichiers, documents
PASSEES = [
    ("0.1", date(2026, 12, 24), "", list(Version.Cle.values)),
    ("0.2", date(2026, 12, 25), "-0.2", NOUVEAUX),
    ("0.3", date(2026, 12, 26), "-0.3", ["confidentialite"]),
    ("0.4", date(2026, 12, 27), "-0.4", ["confidentialite"]),
    ("0.5", date(2026, 12, 28), "-0.5", ["confidentialite"]),
]


def publier_les_editions(nombre: int) -> None:
    """L'état d'une base chargée avant la dernière édition."""
    for numero, jour, suffixe, documents in PASSEES[:nombre]:
        for document, francais, anglais in zip(documents, textes(f"fr{suffixe}"), textes(f"en{suffixe}"), strict=True):
            publier_texte(
                DonneesVersion(
                    document=document,
                    numero=numero,
                    mis_a_jour_le=jour,
                    introduction_fr=francais.introduction,
                    articles_fr=francais.articles,
                    introduction_en=anglais.introduction,
                    articles_en=anglais.articles,
                    provisoire=True,
                )
            )


ATTENDUES = sorted(
    ANCIENNES
    + [(cle, "0.2", date(2026, 12, 25), True, True) for cle in NOUVEAUX]
    + [("confidentialite", "0.3", date(2026, 12, 26), True, True)]
    + [("confidentialite", "0.4", date(2026, 12, 27), True, True)]
    + [("confidentialite", "0.5", date(2026, 12, 28), True, True)]
    + [(cle, "0.6", date(2026, 12, 28), True, True) for cle in NOUVEAUX]
)
DERNIERES = {"mentions-legales": "0.1", "cgu": "0.1", "confidentialite": "0.6", "protection-des-mineurs": "0.6"}


@pytest.mark.parametrize("langue", ["fr", "en"])
def test_charger(client: Client, langue: str) -> None:
    demo.charger()

    assert etat() == ATTENDUES
    attendus = dict(zip(Version.Cle.values, textes(langue), strict=True))
    attendus |= dict(zip(NOUVEAUX, textes(f"{langue}-0.6"), strict=True))
    for cle in Version.Cle.values:
        servi = client.get(f"/api/v1/legal/{cle}?langue={langue}").json()
        assert (servi["numero"], servi["langue"], servi["introduction"], servi["articles"]) == (
            DERNIERES[cle],
            langue,
            attendus[cle].introduction,
            attendus[cle].articles,
        )


@pytest.mark.parametrize(
    "editions", [1, 2, 3, 4, 5], ids=["base en 0.1", "base en 0.2", "base en 0.3", "base en 0.4", "base en 0.5"]
)
def test_charger_sur_une_base_existante(editions: int) -> None:
    publier_les_editions(editions)
    avant = list(Version.objects.order_by("pk").values())

    demo.charger()

    assert list(Version.objects.order_by("pk").values())[: len(avant)] == avant
    assert etat() == ATTENDUES


def test_charger_deux_fois() -> None:
    demo.charger()
    avant = list(Version.objects.order_by("pk").values())

    demo.charger()

    assert len(avant) == 11
    assert list(Version.objects.order_by("pk").values()) == avant


@pytest.mark.parametrize(
    ("editions", "numero", "document"),
    [
        (1, "0.2", "confidentialite"),
        (2, "0.3", "confidentialite"),
        (3, "0.4", "confidentialite"),
        (4, "0.5", "confidentialite"),
        (5, "0.6", "confidentialite"),
        (5, "0.6", "protection-des-mineurs"),
    ],
)
def test_texte_modifie_apres_publication(editions: int, numero: str, document: str) -> None:
    publier_les_editions(editions)
    publier_texte(donnees(document=document, numero=numero))
    avant = list(Version.objects.order_by("pk").values())

    with pytest.raises(VersionRefusee, match=rf"^{document} {re.escape(numero)} est déjà publiée"):
        call_command("donnees_demo")

    assert list(Version.objects.order_by("pk").values()) == avant


def test_texte_modifie_sous_un_numero_publie() -> None:
    publier_texte(donnees(document="cgu", numero="0.1"))

    with pytest.raises(VersionRefusee, match="déjà publiée"):
        call_command("donnees_demo")

    assert list(Version.objects.values_list("document", "introduction_fr")) == [("cgu", "Introduction.")]
