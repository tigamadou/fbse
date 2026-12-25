"""Textes provisoires des quatre documents, en version 0.1.

Relançable : rien ne change. Un texte modifié sous un numéro déjà publié est refusé : il lui faut un nouveau numéro.
"""

from datetime import date
from pathlib import Path

from apps.legal.models import Version
from apps.legal.redaction import Texte, lire
from apps.legal.services import DonneesVersion, publier_texte

CONTENUS = Path(__file__).parent / "contenus"
NUMERO = "0.1"
MIS_A_JOUR_LE = date(2026, 12, 24)


def _textes(langue: str) -> list[Texte]:
    return lire((CONTENUS / f"{langue}.md").read_text(encoding="utf-8"))


def charger() -> None:
    # Les fichiers suivent l'ordre des documents
    for document, francais, anglais in zip(Version.Cle.values, _textes("fr"), _textes("en"), strict=True):
        publier_texte(
            DonneesVersion(
                document=document,
                numero=NUMERO,
                mis_a_jour_le=MIS_A_JOUR_LE,
                introduction_fr=francais.introduction,
                articles_fr=francais.articles,
                introduction_en=anglais.introduction,
                articles_en=anglais.articles,
                provisoire=True,
            )
        )
