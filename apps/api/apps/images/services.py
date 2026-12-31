"""Images envoyées : vérification, nettoyage de toute métadonnée, déclinaisons et image de partage."""

from io import BytesIO
from typing import Any
from uuid import uuid4

from django.core.files.base import ContentFile
from django.core.files.storage import storages
from PIL import Image as ImagePIL
from PIL import ImageCms, ImageOps

from apps.images.models import Image

POIDS_MAX = 10 * 1024 * 1024
PIXELS_MAX = 40_000_000
FORMATS = ("JPEG", "PNG", "WEBP")
EXTENSIONS = {"JPEG": "jpg", "MPO": "jpg", "PNG": "png", "WEBP": "webp"}
CONTENU_ILLISIBLE = "Ce fichier n'est pas une image JPEG, PNG ou WebP lisible."
TROP_DE_PIXELS = "L'image dépasse 40 mégapixels."
# Transformation qui redresse l'image, selon l'orientation EXIF (étiquette 0x0112)
REDRESSEMENTS = {
    2: ImagePIL.Transpose.FLIP_LEFT_RIGHT,
    3: ImagePIL.Transpose.ROTATE_180,
    4: ImagePIL.Transpose.FLIP_TOP_BOTTOM,
    5: ImagePIL.Transpose.TRANSPOSE,
    6: ImagePIL.Transpose.ROTATE_270,
    7: ImagePIL.Transpose.TRANSVERSE,
    8: ImagePIL.Transpose.ROTATE_90,
}

LARGEURS = (480, 768, 1200, 1920)
HAUTEUR_MAX_WEBP = 16_383
QUALITE_WEBP = 75
TAILLE_PARTAGE = (1200, 630)
QUALITE_PARTAGE = 80


class ImageRefusee(Exception):
    """Contenu qui ne convient pas ; le message est affichable au rédacteur."""


def preparer(contenu: bytes) -> ImagePIL.Image:
    """Image vérifiée, redressée, en RGB ou RGBA, sans aucune métadonnée."""
    return _ouvrir(contenu)[0]


def enregistrer_image(contenu: bytes, *, publier: bool = True) -> Image:
    """Garde l'original en privé et publie ses déclinaisons WebP et son image de partage.

    Sans `publier`, rien n'est écrit dans le stockage public : voir `publier_declinaisons`.
    Une image refusée n'écrit rien. Tout est calculé avant la première écriture.
    """
    source, format = _ouvrir(contenu)
    dimensions = _dimensions(*source.size)
    fichiers = _fichiers_publics(source, dimensions) if publier else {}

    identifiant = uuid4().hex
    image = Image(dossier=f"images/{identifiant}", largeurs_hauteurs=[list(taille) for taille in dimensions])
    _deposer(image.dossier, fichiers)
    image.original.save(f"{identifiant}.{EXTENSIONS[format]}", ContentFile(contenu), save=False)
    image.save()
    return image


def publier_declinaisons(image: Image) -> None:
    """Publie les fichiers d'une image depuis son original, sous un dossier neuf que l'image désigne désormais."""
    dossier = f"images/{uuid4().hex}"
    image.largeurs_hauteurs = envoyer_declinaisons(image, dossier)
    image.dossier = dossier
    image.save(update_fields=["dossier", "largeurs_hauteurs"])


def envoyer_declinaisons(image: Image, dossier: str) -> list[list[int]]:
    """Écrit les fichiers publics d'une image sous `dossier` sans toucher à sa ligne ; rend leurs dimensions.

    Pour qui note le dossier avant l'envoi et ne le donne à l'image qu'ensuite.
    """
    with image.original.open("rb") as original:
        source, _ = _ouvrir(original.read())
    dimensions = _dimensions(*source.size)
    _deposer(dossier, _fichiers_publics(source, dimensions))
    return [list(taille) for taille in dimensions]


def _fichiers_publics(source: ImagePIL.Image, dimensions: list[tuple[int, int]]) -> dict[str, bytes]:
    fichiers = {f"{largeur}.webp": _webp(source, largeur, hauteur) for largeur, hauteur in dimensions}
    fichiers["partage.jpg"] = _partage(source)
    return fichiers


def _deposer(dossier: str, fichiers: dict[str, bytes]) -> None:
    for nom, octets in fichiers.items():
        storages["public"].save(f"{dossier}/{nom}", ContentFile(octets))


def _ouvrir(contenu: bytes) -> tuple[ImagePIL.Image, str]:
    """Image préparée et format reconnu dans le contenu."""
    if len(contenu) > POIDS_MAX:
        raise ImageRefusee("L'image dépasse 10 Mo.")
    try:
        # formats limite les décodeurs ; une photo de téléphone au format MPO passe par celui du JPEG
        image: ImagePIL.Image = ImagePIL.open(BytesIO(contenu), formats=FORMATS)
        format = str(image.format)
        if image.width * image.height > PIXELS_MAX:
            raise ImageRefusee(TROP_DE_PIXELS)
        image.load()
        image = _convertir(_redresser(image))
    except (ImagePIL.DecompressionBombError, ImagePIL.DecompressionBombWarning) as erreur:
        # Au-delà de ses propres seuils, Pillow refuse dès l'ouverture, avant le contrôle ci-dessus
        raise ImageRefusee(TROP_DE_PIXELS) from erreur
    except (OSError, SyntaxError, ValueError) as erreur:
        raise ImageRefusee(CONTENU_ILLISIBLE) from erreur
    # Ni EXIF, ni XMP, ni profil, ni commentaire ne doivent être repris à l'enregistrement
    image.info.clear()
    return image, format


def _redresser(image: ImagePIL.Image) -> ImagePIL.Image:
    """Applique l'orientation sans réécrire l'EXIF : ImageOps.exif_transpose échoue sur un EXIF mal formé."""
    redressement = REDRESSEMENTS.get(image.getexif().get(0x0112, 1))
    return image if redressement is None else image.transpose(redressement)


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


def _dimensions(largeur: int, hauteur: int) -> list[tuple[int, int]]:
    """Tailles des déclinaisons : jamais plus larges que la source."""
    plus_grande = min(largeur, LARGEURS[-1])
    largeurs = [cible for cible in LARGEURS if cible < plus_grande] + [plus_grande]
    dimensions = [(cible, max(1, round(hauteur * cible / largeur))) for cible in largeurs]
    if dimensions[-1][1] > HAUTEUR_MAX_WEBP:
        raise ImageRefusee("L'image est trop allongée : recadrez-la avant de l'envoyer.")
    return dimensions


def _encoder(image: ImagePIL.Image, format: str, **options: Any) -> bytes:
    tampon = BytesIO()
    image.save(tampon, format=format, **options)
    return tampon.getvalue()


def _webp(source: ImagePIL.Image, largeur: int, hauteur: int) -> bytes:
    return _encoder(source.resize((largeur, hauteur), ImagePIL.Resampling.LANCZOS), "WEBP", quality=QUALITE_WEBP)


def _partage(source: ImagePIL.Image) -> bytes:
    """JPEG à la taille des aperçus de lien, recadré au centre ; la transparence est posée sur blanc."""
    recadree = ImageOps.fit(source, TAILLE_PARTAGE, ImagePIL.Resampling.LANCZOS)
    if recadree.mode == "RGBA":
        fond = ImagePIL.new("RGB", TAILLE_PARTAGE, "white")
        fond.paste(recadree, mask=recadree.getchannel("A"))
        recadree = fond
    return _encoder(recadree, "JPEG", quality=QUALITE_PARTAGE, optimize=True)
