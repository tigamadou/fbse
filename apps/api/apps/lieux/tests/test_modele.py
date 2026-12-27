from datetime import date
from typing import Any

import pytest
from django.db import IntegrityError
from django.db.models import ProtectedError

from apps.images.demo import photo_demo
from apps.lieux.models import PhotoDeLieu
from apps.lieux.tests.fabriques import creer_lieu

pytestmark = pytest.mark.django_db


def test_les_defauts_d_un_lieu() -> None:
    lieu = creer_lieu()
    lieu.refresh_from_db()

    assert (lieu.publie, lieu.homologue, lieu.accueille_tournois) == (True, False, True)
    assert lieu.equipements == []
    assert (lieu.latitude, lieu.capacite, lieu.accord_le) == (None, None, None)
    assert str(lieu) == lieu.nom


@pytest.mark.parametrize(
    ("contrainte", "champs"),
    [
        ("lieux_nom_rempli", {"nom": ""}),
        ("lieux_slug_rempli", {"slug": ""}),
        ("lieux_ville_remplie", {"ville": ""}),
        ("lieux_departement_connu", {"departement": "paris"}),
        ("lieux_position_complete", {"latitude": 6.36}),
        ("lieux_position_complete", {"longitude": 2.46}),
        ("lieux_equipements_connus", {"equipements": ["piscine"]}),
        ("lieux_equipements_liste", {"equipements": "pc"}),
        ("lieux_accord_avec_contact", {"accord_le": date(2026, 12, 1)}),
    ],
)
def test_la_base_refuse(contrainte: str, champs: dict[str, Any]) -> None:
    with pytest.raises(IntegrityError, match=contrainte):
        creer_lieu(**champs)


@pytest.mark.parametrize("champ", ["responsable_nom", "responsable_telephone", "responsable_courriel"])
def test_un_seul_contact_suffit_a_dater_l_accord(champ: str) -> None:
    assert creer_lieu(accord_le=date(2026, 12, 1), **{champ: "x"}).accord_le == date(2026, 12, 1)


def test_la_base_refuse_une_photo_sans_description() -> None:
    with pytest.raises(IntegrityError, match="lieux_photo_decrite"):
        PhotoDeLieu.objects.create(lieu=creer_lieu(), image=photo_demo(1), description_fr="", ordre=0)


def test_la_base_refuse_une_adresse_du_site_en_double() -> None:
    creer_lieu(slug="salle")

    with pytest.raises(IntegrityError, match="lieux_lieu_slug_key"):
        creer_lieu(slug="salle")


def test_les_photos_suivent_leur_ordre_et_retiennent_leur_image() -> None:
    lieu, image = creer_lieu(), photo_demo(1)
    for ordre, description in ((1, "Deuxième"), (0, "Première")):
        PhotoDeLieu.objects.create(lieu=lieu, image=image, description_fr=description, ordre=ordre)

    assert [photo.description_fr for photo in lieu.photos.all()] == ["Première", "Deuxième"]
    assert str(lieu.photos.first()) == f"{lieu.nom} : Première"
    with pytest.raises(ProtectedError):
        image.delete()
