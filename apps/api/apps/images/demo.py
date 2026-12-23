"""Photos de démonstration (voir photos/CREDITS.md), partagées par les données des autres apps."""

from pathlib import Path

from apps.images.models import Image
from apps.images.services import enregistrer_image
from apps.noyau.stockage import preparer_bucket

PHOTOS = Path(__file__).resolve().parent / "photos"
NUMEROS = range(1, 6)


def photo_demo(numero: int) -> Image:
    """Photo de démonstration 1 à 5 : enregistrée au premier appel, rendue telle quelle ensuite."""
    if numero not in NUMEROS:
        raise ValueError("Les photos de démonstration sont numérotées de 1 à 5.")
    image = Image.objects.filter(cle_demo=numero).first()
    if image is None:
        # Une app chargée avant « images » arrive ici avant charger()
        preparer_bucket()
        image = enregistrer_image((PHOTOS / f"hero-{numero}.jpg").read_bytes())
        image.cle_demo = numero
        image.save(update_fields=["cle_demo"])
    return image


def charger() -> None:
    """Les cinq photos. Relançable ; « make demo » ne prépare pas le stockage par ailleurs."""
    preparer_bucket()
    for numero in NUMEROS:
        photo_demo(numero)
