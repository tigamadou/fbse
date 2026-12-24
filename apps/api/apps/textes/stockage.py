"""Exemplaires en ligne des textes publiés : téléchargement forcé, sous un nom lisible."""

import re

from django.utils.text import slugify

from apps.noyau.stockage import StockagePublic
from apps.textes.fichiers import Format

TYPES_MIME = {
    "pdf": "application/pdf",
    "xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
}
# « slugify » supprimerait les ligatures et collerait les mots que sépare une apostrophe
LETTRES = str.maketrans({"œ": "oe", "Œ": "Oe", "æ": "ae", "Æ": "Ae", "'": " ", "’": " "})
# Le nom commence déjà par « fbse- »
MOTS_REDONDANTS = re.compile(r"(^|-)(de-la-fbse|de-fbse|fbse)(?=-|$)")
TITRE_MAX = 80


class StockageTextes(StockagePublic):
    """Le navigateur enregistre le fichier au lieu de l'ouvrir : la protection de /media/ le bloquerait."""

    def get_object_parameters(self, name: str) -> dict[str, str]:
        nom = name.rsplit("/", 1)[-1]
        return {
            **super().get_object_parameters(name),
            "ContentDisposition": f'attachment; filename="{nom}"',
            "ContentType": TYPES_MIME[nom.rsplit(".", 1)[-1]],
        }


def nom_public(titre_fr: str, version: str, format: Format) -> str:
    """Nom du fichier téléchargé, en ASCII : « fbse-statuts-v2-0.pdf »."""
    titre = MOTS_REDONDANTS.sub("", slugify(titre_fr.translate(LETTRES))).strip("-")
    titre = titre[:TITRE_MAX].rstrip("-") or "document"
    # Les points deviennent des tirets avant « slugify », qui les supprimerait
    numero = slugify(re.sub(r"[\W_]", "-", version))
    suffixe = f"-v{numero}" if numero else ""
    return f"fbse-{titre}{suffixe}.{format.lower()}"
