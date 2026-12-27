from datetime import date

import pytest
from django.test import Client
from django.utils import timezone

from apps.communautes.demo import charger
from apps.communautes.models import Communaute, LienDeJonction
from apps.images.demo import photo_demo
from apps.liens.models import Lien

pytestmark = pytest.mark.django_db


def test_la_demonstration_se_charge_sans_les_jeux_au_prealable() -> None:
    charger()

    assert list(Communaute.objects.values_list("membres", flat=True)) == [312, 204, 148, 96, 86]


def test_la_demonstration_se_relance_sans_doublon(client: Client) -> None:
    charger()
    charger()

    assert list(Communaute.objects.values_list("slug", "departement")) == [
        ("tekken-cotonou", "littoral"),
        ("clash-porto-novo", "oueme"),
        ("mlbb-parakou", "borgou"),
        ("fc-abomey-gamers", "zou"),
        ("tekken-parakou", "borgou"),
    ]
    liens = list(LienDeJonction.objects.all())
    assert len(liens) == 8
    assert {lien.controle_le for lien in liens} == {timezone.localdate()}
    assert all("factice" in lien.adresse.lower() for lien in liens)
    assert set(Lien.objects.filter(prefixe="k").values_list("code", flat=True)) == {"tkc", "crp", "mlp", "fca", "tkp"}
    assert Lien.objects.filter(prefixe="k").count() == 5
    reponse = client.get("/api/v1/liens/k/tkc/wa/aller")
    assert (reponse.status_code, reponse["Location"]) == (302, "https://chat.whatsapp.com/FBSEDemoFacticeTKC")


def test_une_relance_garde_l_image() -> None:
    charger()
    image = photo_demo(1)
    Communaute.objects.filter(slug="tekken-cotonou").update(image=image)

    charger()

    assert Communaute.objects.get(slug="tekken-cotonou").image == image


def test_une_adresse_changee_reste_sans_date_quel_que_soit_le_nombre_de_chargements() -> None:
    charger()
    change = LienDeJonction.objects.filter(communaute__slug="tekken-cotonou", service="wa")
    change.update(adresse="https://chat.whatsapp.com/AutreFactice")

    # Une seule commande « donnees_demo » charge les communautés plusieurs fois
    charger()
    charger()

    assert list(change.values_list("adresse", "controle_le")) == [
        ("https://chat.whatsapp.com/FBSEDemoFacticeTKC", None)
    ]


@pytest.mark.parametrize("controle_le", [None, date(2026, 1, 15)])
def test_une_relance_ne_touche_pas_a_la_date_d_un_lien_inchange(controle_le: date | None) -> None:
    charger()
    lien = LienDeJonction.objects.filter(communaute__slug="tekken-cotonou", service="wa")
    lien.update(controle_le=controle_le)

    charger()

    assert list(lien.values_list("controle_le", flat=True)) == [controle_le]
