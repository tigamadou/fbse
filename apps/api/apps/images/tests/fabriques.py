"""Images de test, fabriquées en mémoire : aucune photo réelle, aucune coordonnée réelle."""

import os
import struct
import urllib.error
import urllib.request
import zlib
from io import BytesIO
from typing import Any

from django.conf import settings as reglages
from PIL import Image as ImagePIL
from PIL import ImageCms

from apps.noyau.stockage import client_s3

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


def profil_rouge_bleu_echanges() -> bytes:
    """Profil ICC différent de sRGB : ses primaires rouge et bleue sont interverties."""
    profil = ImageCms.ImageCmsProfile(ImageCms.createProfile("sRGB")).tobytes()
    # Seuls les noms des étiquettes s'échangent, dans la table : les valeurs ne bougent pas
    return profil.replace(b"rXYZ", b"????").replace(b"bXYZ", b"rXYZ").replace(b"????", b"bXYZ")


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


def adresse_directe(chemin: str) -> str:
    return f"{os.environ['S3_ENDPOINT']}/{reglages.AWS_STORAGE_BUCKET_NAME}/{chemin}"


def reponse_http(url: str) -> tuple[int, str]:
    """Code et type MIME servis à un visiteur sans identifiant."""
    try:
        with urllib.request.urlopen(url, timeout=5) as reponse:
            return int(reponse.status), str(reponse.headers["Content-Type"])
    except urllib.error.HTTPError as erreur:
        with erreur:
            return erreur.code, str(erreur.headers["Content-Type"])


def cles_du_bucket() -> set[str]:
    pages = client_s3().get_paginator("list_objects_v2").paginate(Bucket=reglages.AWS_STORAGE_BUCKET_NAME)
    return {objet["Key"] for page in pages for objet in page.get("Contents", [])}


def exif_mal_forme(orientation: int) -> bytes:
    """EXIF lisible mais incohérent : XResolution (0x011A), un rationnel, y est déclarée en texte."""
    entete = b"Exif\x00\x00MM\x00*" + struct.pack(">IH", 8, 2)
    etiquette_orientation = struct.pack(">HHIH2x", 0x0112, 3, 1, orientation)
    etiquette_resolution = struct.pack(">HHI4s", 0x011A, 2, 4, b"abc\x00")
    return entete + etiquette_orientation + etiquette_resolution + struct.pack(">I", 0)
