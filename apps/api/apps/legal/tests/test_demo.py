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
from apps.legal.services import VersionRefusee, publier_texte
from apps.legal.tests.fabriques import donnees

pytestmark = pytest.mark.django_db

CONTENUS = Path(__file__).parent.parent / "contenus"
FRANCAIS = (CONTENUS / "fr.md").read_text(encoding="utf-8")
ANGLAIS = (CONTENUS / "en.md").read_text(encoding="utf-8")


def test_charger(client: Client) -> None:
    demo.charger()

    versions = {version.document: version for version in Version.objects.all()}
    assert sorted(versions) == sorted(Version.Cle.values)
    for version in versions.values():
        assert (version.numero, version.publiee, version.provisoire) == ("0.1", True, True)
        assert version.mis_a_jour_le == date(2026, 12, 24)
        assert version.introduction_en
        assert version.articles_en
    for langue, source in (("fr", FRANCAIS), ("en", ANGLAIS)):
        servis = [client.get(f"/api/v1/legal/{cle}?langue={langue}").json() for cle in Version.Cle.values]
        assert [(servi["langue"], servi["introduction"], servi["articles"]) for servi in servis] == [
            (langue, texte.introduction, texte.articles) for texte in lire(source)
        ]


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


@pytest.mark.parametrize("suffixe", ["", "-0.2"], ids=["0.1", "0.2"])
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


def test_charger_deux_fois() -> None:
    demo.charger()
    avant = list(Version.objects.order_by("pk").values())

    demo.charger()

    assert len(avant) == 4
    assert list(Version.objects.order_by("pk").values()) == avant


def test_texte_modifie_sous_un_numero_publie() -> None:
    publier_texte(donnees(document="cgu", numero="0.1"))

    with pytest.raises(VersionRefusee, match="déjà publiée"):
        call_command("donnees_demo")

    assert list(Version.objects.values_list("document", "introduction_fr")) == [("cgu", "Introduction.")]
