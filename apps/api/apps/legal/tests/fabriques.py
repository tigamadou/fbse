from datetime import date
from typing import Any

from apps.legal.models import Version
from apps.legal.services import DonneesVersion, enregistrer_version, publier


def paragraphe(texte: str = "Texte.") -> dict[str, Any]:
    return {"type": "paragraphe", "texte": [{"texte": texte}]}


def article(cle: str = "objet", titre: str = "Objet", corps: Any = None) -> dict[str, Any]:
    return {"cle": cle, "titre": titre, "corps": [paragraphe()] if corps is None else corps}


def donnees(**champs: Any) -> DonneesVersion:
    defauts: dict[str, Any] = {
        "document": "cgu",
        "numero": "1.0",
        "mis_a_jour_le": date(2026, 9, 1),
        "introduction_fr": "Introduction.",
        "articles_fr": [article()],
    }
    return DonneesVersion(**(defauts | champs))


def creer_version(*, publiee: bool = False, **champs: Any) -> Version:
    version = enregistrer_version(donnees(**champs))
    return publier(version) if publiee else version
