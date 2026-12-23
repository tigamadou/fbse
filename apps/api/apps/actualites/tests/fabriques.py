from datetime import timedelta
from io import BytesIO
from itertools import count
from typing import Any

from django.utils import timezone
from PIL import Image as ImagePIL

from apps.actualites.models import Article
from apps.images.models import Image
from apps.images.services import enregistrer_image

_numeros = count(1)


def paragraphe(texte: str) -> dict[str, object]:
    return {"type": "paragraphe", "texte": [{"texte": texte}]}


def creer_article(**champs: object) -> Article:
    numero = next(_numeros)
    valeurs: dict[str, Any] = {
        "categorie": Article.Categorie.COMPETITION,
        "titre_fr": f"Article {numero}",
        "chapo_fr": f"Chapô {numero}",
        "corps_fr": [paragraphe("Texte.")],
        "etat": Article.Etat.PUBLIE,
        "publie_le": timezone.now() - timedelta(days=1),
        "slug": f"article-{numero}",
    }
    return Article.objects.create(**(valeurs | champs))


def creer_image() -> Image:
    tampon = BytesIO()
    ImagePIL.new("RGB", (32, 18), "gray").save(tampon, format="JPEG")
    return enregistrer_image(tampon.getvalue())
