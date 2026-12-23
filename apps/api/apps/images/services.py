"""Images envoyées : vérification, redressement et retrait de toute métadonnée."""

from io import BytesIO

from PIL import Image as ImagePIL
from PIL import ImageCms, ImageOps

POIDS_MAX = 10 * 1024 * 1024
PIXELS_MAX = 40_000_000
FORMATS = ("JPEG", "PNG", "WEBP")
CONTENU_ILLISIBLE = "Ce fichier n'est pas une image JPEG, PNG ou WebP lisible."


class ImageRefusee(Exception):
    """Contenu qui ne convient pas ; le message est affichable au rédacteur."""


def preparer(contenu: bytes) -> ImagePIL.Image:
    """Image vérifiée, redressée, en RGB ou RGBA, sans aucune métadonnée."""
    if len(contenu) > POIDS_MAX:
        raise ImageRefusee("L'image dépasse 10 Mo.")
    try:
        # formats limite les décodeurs ; une photo de téléphone au format MPO passe par celui du JPEG
        image: ImagePIL.Image = ImagePIL.open(BytesIO(contenu), formats=FORMATS)
        if image.width * image.height > PIXELS_MAX:
            raise ImageRefusee("L'image dépasse 40 mégapixels.")
        image.load()
        image = _convertir(ImageOps.exif_transpose(image))
    except (
        OSError,
        SyntaxError,
        ValueError,
        ImagePIL.DecompressionBombError,
        ImagePIL.DecompressionBombWarning,
    ) as erreur:
        raise ImageRefusee(CONTENU_ILLISIBLE) from erreur
    # Ni EXIF, ni XMP, ni profil, ni commentaire ne doivent être repris à l'enregistrement
    image.info.clear()
    return image


def _convertir(image: ImagePIL.Image) -> ImagePIL.Image:
    """RGB, ou RGBA s'il y a de la transparence, dans l'espace de couleur sRGB."""
    if image.mode.startswith("I"):
        # Gris 16 bits : sans cette division, il sort blanc
        image.info.pop("transparency", None)
        image = image.convert("I").point(lambda valeur: valeur * (1 / 256)).convert("L")

    profil = image.info.get("icc_profile")
    alpha = image.convert("RGBA").getchannel("A") if image.has_transparency_data else None
    # Modes que les profils de couleur savent lire
    if image.mode in ("LA", "La", "1"):
        image = image.convert("L")
    elif image.mode not in ("RGB", "CMYK", "L"):
        image = image.convert("RGB")

    couleurs = _en_srgb(image, profil) if profil else None
    if couleurs is None:
        couleurs = image.convert("RGB")
    if alpha is not None:
        couleurs.putalpha(alpha)
    return couleurs


def _en_srgb(image: ImagePIL.Image, profil: bytes) -> ImagePIL.Image | None:
    """Sans cette conversion, les photos Display P3 des téléphones ternissent. None si le profil est illisible."""
    try:
        return ImageCms.profileToProfile(
            image, ImageCms.ImageCmsProfile(BytesIO(profil)), ImageCms.createProfile("sRGB"), outputMode="RGB"
        )
    except OSError, ImageCms.PyCMSError:
        return None
