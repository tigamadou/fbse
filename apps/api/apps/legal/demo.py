"""Textes provisoires des documents légaux : la 0.1 des quatre, la 0.2 de deux d'entre eux, les 0.3, 0.4 et 0.5 de la
politique de confidentialité, puis la 0.6 de la confidentialité et de la protection des mineurs.

Relançable : rien ne change. Un texte modifié sous un numéro déjà publié est refusé : il lui faut un nouveau numéro.
"""

from dataclasses import dataclass
from datetime import date
from pathlib import Path

from apps.legal.models import Version
from apps.legal.redaction import Texte, lire
from apps.legal.services import DonneesVersion, publier_texte

CONTENUS = Path(__file__).parent / "contenus"


@dataclass(frozen=True)
class Edition:
    numero: str
    mis_a_jour_le: date
    # « fr{suffixe}.md » et « en{suffixe}.md »
    suffixe: str
    # Dans l'ordre des textes des fichiers
    documents: tuple[str, ...]


# Dans l'ordre des numéros : sur une base neuve, une version inférieure à la publiée serait refusée
EDITIONS = (
    Edition("0.1", date(2026, 12, 24), "", tuple(Version.Cle.values)),
    Edition(
        "0.2",
        date(2026, 12, 25),
        "-0.2",
        (Version.Cle.CONFIDENTIALITE.value, Version.Cle.MINEURS.value),
    ),
    Edition("0.3", date(2026, 12, 26), "-0.3", (Version.Cle.CONFIDENTIALITE.value,)),
    Edition("0.4", date(2026, 12, 27), "-0.4", (Version.Cle.CONFIDENTIALITE.value,)),
    Edition("0.5", date(2026, 12, 28), "-0.5", (Version.Cle.CONFIDENTIALITE.value,)),
    Edition(
        "0.6",
        date(2026, 12, 28),
        "-0.6",
        (Version.Cle.CONFIDENTIALITE.value, Version.Cle.MINEURS.value),
    ),
)


def _textes(nom: str) -> list[Texte]:
    return lire((CONTENUS / f"{nom}.md").read_text(encoding="utf-8"))


def charger() -> None:
    for edition in EDITIONS:
        francais_et_anglais = zip(
            edition.documents, _textes(f"fr{edition.suffixe}"), _textes(f"en{edition.suffixe}"), strict=True
        )
        for document, francais, anglais in francais_et_anglais:
            publier_texte(
                DonneesVersion(
                    document=document,
                    numero=edition.numero,
                    mis_a_jour_le=edition.mis_a_jour_le,
                    introduction_fr=francais.introduction,
                    articles_fr=francais.articles,
                    introduction_en=anglais.introduction,
                    articles_en=anglais.articles,
                    provisoire=True,
                )
            )
