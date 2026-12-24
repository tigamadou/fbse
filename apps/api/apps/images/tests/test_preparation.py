from io import BytesIO

import pytest
from PIL import Image as ImagePIL
from PIL import ImageCms

from apps.images.services import POIDS_MAX, ImageRefusee, preparer
from apps.images.tests.fabriques import (
    exif_avec_gps,
    exif_mal_forme,
    moitie_rouge_moitie_bleue,
    octets,
    octets_image,
    png_forge,
    profil_rouge_bleu_echanges,
)


def proche(pixel: object, attendu: tuple[int, ...]) -> bool:
    assert isinstance(pixel, tuple)
    return all(abs(valeur - cible) <= 8 for valeur, cible in zip(pixel, attendu, strict=True))


@pytest.mark.parametrize("format", ["JPEG", "PNG", "WEBP"])
def test_les_formats_admis_sont_acceptes(format: str) -> None:
    image = preparer(octets_image(format=format))

    assert image.size == (64, 48)
    assert image.mode == "RGB"


def test_une_photo_mpo_de_telephone_est_acceptee() -> None:
    contenu = octets_image(format="MPO", save_all=True, append_images=[ImagePIL.new("RGB", (64, 48), "blue")])
    assert ImagePIL.open(BytesIO(contenu)).format == "MPO"

    image = preparer(contenu)

    assert image.size == (64, 48)
    assert proche(image.getpixel((0, 0)), (255, 0, 0))


@pytest.mark.parametrize(
    "contenu",
    [
        b"\xff\xd8\xff\xe0" + b"faux" * 100,
        b"ceci n'est pas une image",
        b"",
        octets_image(400, 300)[: len(octets_image(400, 300)) // 2],
    ],
    ids=["entete-jpeg", "texte", "vide", "tronque"],
)
def test_un_faux_jpeg_est_refuse(contenu: bytes) -> None:
    with pytest.raises(ImageRefusee, match="JPEG, PNG ou WebP"):
        preparer(contenu)


@pytest.mark.parametrize(
    "contenu",
    [
        octets_image(format="GIF"),
        octets_image(format="BMP"),
        octets_image(format="TIFF"),
        b'<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>',
    ],
    ids=["gif", "bmp", "tiff", "svg"],
)
def test_un_format_non_admis_est_refuse(contenu: bytes) -> None:
    with pytest.raises(ImageRefusee):
        preparer(contenu)


def test_plus_de_10_mo_est_refuse() -> None:
    contenu = octets_image().ljust(POIDS_MAX + 1, b"\x00")

    with pytest.raises(ImageRefusee, match="10 Mo"):
        preparer(contenu)


def test_10_mo_exactement_sont_acceptes() -> None:
    assert preparer(octets_image().ljust(POIDS_MAX, b"\x00")).size == (64, 48)


def test_plus_de_40_megapixels_est_refuse() -> None:
    with pytest.raises(ImageRefusee, match="40 mégapixels"):
        preparer(png_forge(8000, 5001))


@pytest.mark.parametrize("cote", [10_000, 50_000], ids=["avertissement", "erreur"])
def test_une_bombe_de_decompression_est_refusee(cote: int) -> None:
    with pytest.raises(ImageRefusee, match="40 mégapixels"):
        preparer(png_forge(cote, cote))


def test_l_orientation_est_appliquee() -> None:
    contenu = moitie_rouge_moitie_bleue(exif=exif_avec_gps(orientation=6))

    image = preparer(contenu)

    assert image.size == (200, 400)
    assert proche(image.getpixel((100, 50)), (255, 0, 0))
    assert proche(image.getpixel((100, 350)), (0, 0, 255))


def test_aucune_metadonnee_ne_reste() -> None:
    contenu = octets_image(exif=exif_avec_gps(), xmp=b"<x:xmpmeta/>", comment=b"commentaire")
    source = ImagePIL.open(BytesIO(contenu))
    assert source.getexif().get_ifd(0x8825)
    assert {"xmp", "comment"} <= source.info.keys()

    image = preparer(contenu)

    assert image.info == {}
    assert not image.getexif()


@pytest.mark.parametrize(
    "contenu",
    [
        octets_image(format="PNG", mode="RGBA", couleur=(255, 0, 0, 0)),
        octets_image(format="PNG", mode="P", couleur=0, transparency=0),
        octets_image(format="PNG", mode="LA", couleur=(128, 0)),
    ],
    ids=["rgba", "palette", "gris"],
)
def test_la_transparence_est_conservee(contenu: bytes) -> None:
    image = preparer(contenu)

    assert image.mode == "RGBA"
    pixel = image.getpixel((0, 0))
    assert isinstance(pixel, tuple)
    assert pixel[3] == 0


@pytest.mark.parametrize(
    "contenu",
    [
        octets_image(mode="CMYK", couleur=(0, 0, 0, 0)),
        octets_image(mode="L", couleur=128),
        octets_image(format="PNG", mode="P", couleur=0),
    ],
    ids=["cmjn", "gris", "palette"],
)
def test_les_autres_couleurs_sont_converties_en_rvb(contenu: bytes) -> None:
    assert preparer(contenu).mode == "RGB"


def test_un_gris_16_bits_garde_ses_valeurs() -> None:
    image = preparer(octets_image(format="PNG", mode="I;16", couleur=32768))

    assert proche(image.getpixel((0, 0)), (128, 128, 128))


def profil_srgb() -> bytes:
    return ImageCms.ImageCmsProfile(ImageCms.createProfile("sRGB")).tobytes()


@pytest.mark.parametrize(("mode", "couleur"), [("RGB", (200, 100, 50)), ("RGBA", (200, 100, 50, 128))])
def test_le_profil_de_couleur_est_converti_puis_retire(mode: str, couleur: tuple[int, ...]) -> None:
    contenu = octets(ImagePIL.new(mode, (64, 48), couleur), "PNG", icc_profile=profil_srgb())

    image = preparer(contenu)

    assert image.mode == mode
    assert "icc_profile" not in image.info
    assert proche(image.getpixel((0, 0)), couleur)


@pytest.mark.parametrize(
    ("mode", "couleur", "attendu"),
    [("RGB", (255, 0, 0), (0, 0, 255)), ("RGBA", (255, 0, 0, 128), (0, 0, 255, 128))],
)
def test_un_profil_different_de_srgb_est_converti(
    mode: str, couleur: tuple[int, ...], attendu: tuple[int, ...]
) -> None:
    contenu = octets(ImagePIL.new(mode, (64, 48), couleur), "PNG", icc_profile=profil_rouge_bleu_echanges())

    image = preparer(contenu)

    assert image.mode == mode
    assert proche(image.getpixel((0, 0)), attendu)


def test_un_profil_illisible_est_ignore() -> None:
    image = preparer(octets_image(icc_profile=b"faux"))

    assert image.mode == "RGB"
    assert proche(image.getpixel((0, 0)), (255, 0, 0))
    assert "icc_profile" not in image.info


def test_un_exif_mal_forme_n_empeche_pas_de_redresser_la_photo() -> None:
    image = preparer(moitie_rouge_moitie_bleue(exif=exif_mal_forme(orientation=6)))

    assert image.size == (200, 400)
    assert proche(image.getpixel((100, 50)), (255, 0, 0))
    assert proche(image.getpixel((100, 350)), (0, 0, 255))
    assert image.info == {}


# Source de trois pixels sur deux : a b c / d e f. Attendu selon la norme EXIF, ligne par ligne.
@pytest.mark.parametrize(
    ("orientation", "attendu"),
    [
        (1, ["abc", "def"]),
        (2, ["cba", "fed"]),
        (3, ["fed", "cba"]),
        (4, ["def", "abc"]),
        (5, ["ad", "be", "cf"]),
        (6, ["da", "eb", "fc"]),
        (7, ["fc", "eb", "da"]),
        (8, ["cf", "be", "ad"]),
        (9, ["abc", "def"]),
    ],
)
def test_chaque_orientation_est_appliquee(orientation: int, attendu: list[str]) -> None:
    gris = {lettre: rang * 40 for rang, lettre in enumerate("abcdef")}
    source = ImagePIL.new("L", (3, 2))
    source.putdata(list(gris.values()))
    exif = ImagePIL.Exif()
    exif[0x0112] = orientation

    image = preparer(octets(source, "PNG", exif=exif))

    assert image.size == (len(attendu[0]), len(attendu))
    pixels = [image.getpixel((x, y)) for y in range(image.height) for x in range(image.width)]
    assert pixels == [(gris[lettre],) * 3 for ligne in attendu for lettre in ligne]
