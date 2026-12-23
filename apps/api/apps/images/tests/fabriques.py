"""Images de test, fabriquées en mémoire : aucune photo réelle, aucune coordonnée réelle."""

import struct
import zlib
from io import BytesIO
from typing import Any

from PIL import Image as ImagePIL

Couleur = str | int | tuple[int, ...]


def octets(image: ImagePIL.Image, format: str, **options: Any) -> bytes:
    tampon = BytesIO()
    image.save(tampon, format=format, **options)
    return tampon.getvalue()


def octets_image(
    largeur: int = 64,
    hauteur: int = 48,
    format: str = "JPEG",
    mode: str = "RGB",
    couleur: Couleur = "red",
    **options: Any,
) -> bytes:
    return octets(ImagePIL.new(mode, (largeur, hauteur), couleur), format, **options)


def moitie_rouge_moitie_bleue(largeur: int = 400, hauteur: int = 200, **options: Any) -> bytes:
    image = ImagePIL.new("RGB", (largeur, hauteur), "blue")
    image.paste("red", (0, 0, largeur // 2, hauteur))
    return octets(image, "JPEG", **options)


def exif_avec_gps(orientation: int | None = None) -> ImagePIL.Exif:
    """EXIF portant une position inventée."""
    exif = ImagePIL.Exif()
    position = exif.get_ifd(0x8825)
    position[1] = "N"
    position[2] = (1.0, 2.0, 3.0)
    position[3] = "E"
    position[4] = (4.0, 5.0, 6.0)
    if orientation is not None:
        exif[0x0112] = orientation
    return exif


def png_forge(largeur: int, hauteur: int) -> bytes:
    """PNG dont l'en-tête annonce des dimensions que les données ne portent pas."""

    def bloc(nom: bytes, donnees: bytes) -> bytes:
        return struct.pack(">I", len(donnees)) + nom + donnees + struct.pack(">I", zlib.crc32(nom + donnees))

    entete = struct.pack(">IIBBBBB", largeur, hauteur, 8, 2, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + bloc(b"IHDR", entete) + bloc(b"IDAT", zlib.compress(b"\x00")) + bloc(b"IEND", b"")
