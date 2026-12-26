import re
from datetime import date
from pathlib import Path
from typing import Any

import pytest
from django.core.management import call_command
from django.test import Client

from apps.legal import demo
from apps.legal.models import Version
from apps.legal.redaction import lire
from apps.legal.services import DonneesVersion, VersionRefusee, publier_texte
from apps.legal.tests.fabriques import donnees

pytestmark = pytest.mark.django_db

CONTENUS = Path(__file__).parent.parent / "contenus"
FRANCAIS = (CONTENUS / "fr.md").read_text(encoding="utf-8")
ANGLAIS = (CONTENUS / "en.md").read_text(encoding="utf-8")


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


@pytest.mark.parametrize("suffixe", ["", "-0.2", "-0.3"], ids=["0.1", "0.2", "0.3"])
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


def publier_la_0_1() -> None:
    """L'état d'une base chargée avant la 0.2."""
    for document, francais, anglais in zip(Version.Cle.values, lire(FRANCAIS), lire(ANGLAIS), strict=True):
        publier_texte(
            DonneesVersion(
                document=document,
                numero="0.1",
                mis_a_jour_le=date(2026, 12, 24),
                introduction_fr=francais.introduction,
                articles_fr=francais.articles,
                introduction_en=anglais.introduction,
                articles_en=anglais.articles,
                provisoire=True,
            )
        )


def etat() -> list[tuple[str, str, date, bool, bool]]:
    return sorted((v.document, v.numero, v.mis_a_jour_le, v.publiee, v.provisoire) for v in Version.objects.all())


ANCIENNES = [(cle, "0.1", date(2026, 12, 24), True, True) for cle in Version.Cle.values]
ATTENDUES = sorted(ANCIENNES + [(cle, "0.2", date(2026, 12, 25), True, True) for cle in NOUVEAUX])


@pytest.mark.parametrize("langue", ["fr", "en"])
def test_charger(client: Client, langue: str) -> None:
    demo.charger()

    assert etat() == ATTENDUES
    anciens = dict(zip(Version.Cle.values, lire((CONTENUS / f"{langue}.md").read_text(encoding="utf-8")), strict=True))
    nouveaux = dict(zip(NOUVEAUX, lire((CONTENUS / f"{langue}-0.2.md").read_text(encoding="utf-8")), strict=True))
    for cle in Version.Cle.values:
        servi = client.get(f"/api/v1/legal/{cle}?langue={langue}").json()
        texte = (anciens | nouveaux)[cle]
        assert (servi["numero"], servi["langue"], servi["introduction"], servi["articles"]) == (
            "0.2" if cle in NOUVEAUX else "0.1",
            langue,
            texte.introduction,
            texte.articles,
        )


def test_charger_sur_une_base_en_0_1() -> None:
    publier_la_0_1()
    avant = list(Version.objects.order_by("pk").values())

    demo.charger()

    assert list(Version.objects.order_by("pk").values())[:4] == avant
    assert etat() == ATTENDUES


def test_charger_deux_fois() -> None:
    demo.charger()
    avant = list(Version.objects.order_by("pk").values())

    demo.charger()

    assert len(avant) == 6
    assert list(Version.objects.order_by("pk").values()) == avant


def test_texte_0_2_modifie_apres_publication() -> None:
    publier_la_0_1()
    publier_texte(donnees(document="confidentialite", numero="0.2"))
    avant = list(Version.objects.order_by("pk").values())

    with pytest.raises(VersionRefusee, match=r"^confidentialite 0\.2 est déjà publiée"):
        call_command("donnees_demo")

    assert list(Version.objects.order_by("pk").values()) == avant


def test_texte_modifie_sous_un_numero_publie() -> None:
    publier_texte(donnees(document="cgu", numero="0.1"))

    with pytest.raises(VersionRefusee, match="déjà publiée"):
        call_command("donnees_demo")

    assert list(Version.objects.values_list("document", "introduction_fr")) == [("cgu", "Introduction.")]
