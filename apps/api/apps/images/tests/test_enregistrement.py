from collections.abc import Iterator
from io import BytesIO
from typing import Any

import pytest
from django.core.files.storage import storages
from PIL import Image as ImagePIL

from apps.images.models import Image
from apps.images.services import ImageRefusee, enregistrer_image, envoyer_declinaisons, publier_declinaisons
from apps.images.tests.fabriques import (
    adresse_directe,
    cles_du_bucket,
    exif_avec_gps,
    moitie_rouge_moitie_bleue,
    octets_image,
    reponse_http,
)

pytestmark = pytest.mark.django_db


def fichier_public(image: Image, nom: str) -> bytes:
    with storages["public"].open(f"{image.dossier}/{nom}") as fichier:
        return bytes(fichier.read())


def ouvrir(image: Image, nom: str) -> ImagePIL.Image:
    return ImagePIL.open(BytesIO(fichier_public(image, nom)))


def test_quatre_declinaisons_webp_pour_une_grande_image() -> None:
    image = enregistrer_image(octets_image(2000, 1125))

    assert image.largeurs_hauteurs == [[480, 270], [768, 432], [1200, 675], [1920, 1080]]
    for largeur, hauteur in image.largeurs_hauteurs:
        declinaison = ouvrir(image, f"{largeur}.webp")
        assert declinaison.format == "WEBP"
        assert declinaison.size == (largeur, hauteur)
    assert [declinaison["largeur"] for declinaison in image.declinaisons] == [480, 768, 1200, 1920]
    assert image.adresse == f"/media/{image.dossier}/1920.webp"
    assert image.declinaisons[0]["adresse"] == f"/media/{image.dossier}/480.webp"
    assert image.partage == f"/media/{image.dossier}/partage.jpg"
    assert (image.largeur, image.hauteur) == (1920, 1080)
    assert str(image) == image.dossier


@pytest.mark.parametrize(
    ("source", "largeurs"), [(1000, [480, 768, 1000]), (768, [480, 768]), (300, [300])], ids=["1000", "768", "300"]
)
def test_jamais_d_agrandissement(source: int, largeurs: list[int]) -> None:
    image = enregistrer_image(octets_image(source, 200))

    assert [largeur for largeur, _ in image.largeurs_hauteurs] == largeurs
    assert image.largeur == source


@pytest.mark.parametrize(("largeur", "hauteur"), [(2000, 1125), (600, 1400), (300, 200)])
def test_l_image_de_partage_est_un_jpeg_de_1200_sur_630(largeur: int, hauteur: int) -> None:
    partage = ouvrir(enregistrer_image(octets_image(largeur, hauteur)), "partage.jpg")

    assert partage.format == "JPEG"
    assert partage.size == (1200, 630)


def test_la_transparence_du_partage_devient_blanche() -> None:
    contenu = octets_image(1200, 630, format="PNG", mode="RGBA", couleur=(255, 0, 0, 0))

    pixel = ouvrir(enregistrer_image(contenu), "partage.jpg").getpixel((600, 315))

    assert pixel == (255, 255, 255)


def test_la_position_gps_disparait_de_tous_les_fichiers_publics() -> None:
    contenu = octets_image(800, 600, exif=exif_avec_gps(), xmp=b"<x:xmpmeta>MARQUE-SECRETE</x:xmpmeta>")
    assert ImagePIL.open(BytesIO(contenu)).getexif().get_ifd(0x8825)
    assert b"MARQUE-SECRETE" in contenu

    image = enregistrer_image(contenu)

    for nom in [*(f"{largeur}.webp" for largeur, _ in image.largeurs_hauteurs), "partage.jpg"]:
        public = ouvrir(image, nom)
        assert not public.getexif()
        assert not {"exif", "xmp", "icc_profile", "comment"} & public.info.keys()
        assert b"MARQUE-SECRETE" not in fichier_public(image, nom)


def test_les_dimensions_suivent_l_orientation() -> None:
    image = enregistrer_image(moitie_rouge_moitie_bleue(exif=exif_avec_gps(orientation=6)))

    assert (image.largeur, image.hauteur) == (200, 400)


@pytest.mark.parametrize(("format", "extension"), [("JPEG", "jpg"), ("PNG", "png"), ("WEBP", "webp"), ("MPO", "jpg")])
def test_l_original_est_garde_prive_et_intact(format: str, extension: str) -> None:
    options: dict[str, Any] = (
        {"save_all": True, "append_images": [ImagePIL.new("RGB", (64, 48))]} if format == "MPO" else {}
    )
    contenu = octets_image(format=format, **options)

    image = enregistrer_image(contenu)

    image.refresh_from_db()
    with image.original.open() as original:
        assert original.read() == contenu
    assert image.original.name.startswith("images/originaux/")
    assert image.original.name.endswith(f".{extension}")
    assert reponse_http(adresse_directe(f"prive/{image.original.name}"))[0] == 403


def test_les_declinaisons_sont_publiques_et_typees() -> None:
    image = enregistrer_image(octets_image(800, 600))

    assert reponse_http(adresse_directe(f"public/{image.dossier}/480.webp")) == (200, "image/webp")
    assert reponse_http(adresse_directe(f"public/{image.dossier}/partage.jpg")) == (200, "image/jpeg")


def test_deux_envois_du_meme_contenu_ont_des_adresses_differentes() -> None:
    contenu = octets_image()

    assert enregistrer_image(contenu).adresse != enregistrer_image(contenu).adresse


def test_une_image_refusee_n_ecrit_rien() -> None:
    avant = cles_du_bucket()

    with pytest.raises(ImageRefusee):
        enregistrer_image(b"\xff\xd8\xff\xe0faux")

    assert Image.objects.count() == 0
    assert cles_du_bucket() == avant


def test_une_image_trop_allongee_est_refusee() -> None:
    avant = cles_du_bucket()

    with pytest.raises(ImageRefusee, match="allongée"):
        enregistrer_image(octets_image(100, 20_000))

    assert Image.objects.count() == 0
    assert cles_du_bucket() == avant


@pytest.fixture
def ecritures_publiques() -> Iterator[list[str]]:
    """Les noms écrits dans le stockage public, même effacés ensuite."""
    ecrits: list[str] = []
    stockage: Any = storages["public"]
    enregistrer = stockage._save

    def relever(nom: str, contenu: Any) -> str:
        ecrits.append(nom)
        return str(enregistrer(nom, contenu))

    stockage._save = relever
    try:
        yield ecrits
    finally:
        del stockage._save


def test_sans_publication_rien_ne_s_ecrit_en_public(ecritures_publiques: list[str]) -> None:
    contenu = octets_image(2000, 1125)

    image = enregistrer_image(contenu, publier=False)

    assert ecritures_publiques == []
    image.refresh_from_db()
    assert image.largeurs_hauteurs == [[480, 270], [768, 432], [1200, 675], [1920, 1080]]
    with image.original.open() as original:
        assert original.read() == contenu
    assert reponse_http(adresse_directe(f"prive/{image.original.name}"))[0] == 403


@pytest.mark.parametrize(("contenu", "motif"), [((b"\xff\xd8\xff\xe0faux"), "lisible"), (None, "allongée")])
def test_sans_publication_les_refus_restent(contenu: bytes | None, motif: str) -> None:
    avant = cles_du_bucket()

    with pytest.raises(ImageRefusee, match=motif):
        enregistrer_image(contenu or octets_image(100, 20_000), publier=False)

    assert Image.objects.count() == 0
    assert cles_du_bucket() == avant


def test_la_publication_genere_les_fichiers_sous_un_dossier_neuf() -> None:
    image = enregistrer_image(octets_image(1000, 500), publier=False)
    ancien = image.dossier

    publier_declinaisons(image)

    lue = Image.objects.get(pk=image.pk)
    assert (lue.dossier, lue.largeurs_hauteurs) == (image.dossier, [[480, 240], [768, 384], [1000, 500]])
    assert lue.dossier != ancien
    assert lue.dossier.startswith("images/")
    for largeur, hauteur in lue.largeurs_hauteurs:
        assert ouvrir(lue, f"{largeur}.webp").size == (largeur, hauteur)
    assert ouvrir(lue, "partage.jpg").size == (1200, 630)
    assert Image.objects.count() == 1


def test_l_envoi_des_declinaisons_ne_touche_pas_l_image() -> None:
    image = enregistrer_image(octets_image(1000, 500), publier=False)
    ancien = image.dossier

    dimensions = envoyer_declinaisons(image, "images/note-d-avance")

    assert dimensions == [[480, 240], [768, 384], [1000, 500]]
    assert image.dossier == ancien
    assert Image.objects.get(pk=image.pk).dossier == ancien
    assert storages["public"].exists("images/note-d-avance/partage.jpg")
