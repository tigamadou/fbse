from datetime import date, timedelta
from typing import Any

import pytest
from django.test import Client
from django.utils import timezone

from apps.communautes.demo import charger
from apps.communautes.lecture import publiees
from apps.communautes.models import Communaute, LienDeJonction
from apps.images.demo import photo_demo
from apps.liens.models import Lien

pytestmark = pytest.mark.django_db


def test_la_demonstration_se_charge_sans_les_jeux_au_prealable() -> None:
    charger()

    membres = [900, 820, 540, 312, 260, 210, 204, 175, 148, 120, 96, 86, 58, 12]
    assert list(Communaute.objects.values_list("membres", flat=True)) == membres


def etat() -> tuple[list[Any], ...]:
    return (
        list(Communaute.objects.order_by("pk").values_list("pk", "slug", "departement", "lieu_habituel__nom")),
        list(
            LienDeJonction.objects.order_by("communaute", "ordre").values_list(
                "communaute", "service", "adresse", "controle_le"
            )
        ),
        list(Lien.objects.filter(prefixe="k").order_by("pk").values_list("cible", "code")),
    )


def test_la_demonstration_se_relance_sans_doublon() -> None:
    charger()
    avant = etat()

    charger()

    assert etat() == avant


def test_les_communautes_de_la_demonstration(client: Client) -> None:
    charger()

    assert Communaute.objects.count() == 14
    assert [c.sigle for c in Communaute.objects.filter(publiee=False)] == ["FERME"]
    assert publiees().count() == 13
    assert len(set(publiees().exclude(departement="").values_list("departement", flat=True))) == 7
    assert sorted(publiees().filter(ville="").values_list("sigle", flat=True)) == ["CRB", "FGC"]
    assert set(Lien.objects.filter(prefixe="k").values_list("code", flat=True)) == {
        sigle.lower() for sigle in Communaute.objects.values_list("sigle", flat=True)
    }
    assert Lien.objects.filter(prefixe="k").count() == 14
    liens = list(LienDeJonction.objects.all())
    assert (len(liens), sum(lien.controle_le is not None for lien in liens)) == (23, 22)
    assert all("factice" in lien.adresse.lower() for lien in liens)
    assert not LienDeJonction.objects.filter(communaute__sigle="NTG", controle_le__isnull=False).exists()
    for sigle in ("GLU", "UAC"):
        assert Communaute.objects.get(sigle=sigle).jeux.count() == 3
    assert dict(Communaute.objects.filter(sigle__in=["GLU", "UAC", "TKC"]).values_list("sigle", "type")) == {
        "GLU": "feminine",
        "UAC": "scolaire",
        "TKC": "joueurs",
    }
    reponse = client.get("/api/v1/liens/k/tkc/wa/aller")
    assert (reponse.status_code, reponse["Location"]) == (302, "https://chat.whatsapp.com/FBSEDemoFacticeTKC")


def test_tekken_cotonou_est_complete() -> None:
    charger()

    tkc = Communaute.objects.get(slug="tekken-cotonou")

    assert tkc.presentation_fr
    assert tkc.presentation_en
    assert tkc.creation == 2023
    assert tkc.lieu_habituel is not None
    assert tkc.lieu_habituel.nom == "Cyber Akpakpa"
    aujourd_hui = timezone.localdate()
    assert list(tkc.liens.values_list("service", "precision_fr", "precision_en", "controle_le")) == [
        ("wa", "Validation par un admin", "Approval by an admin", aujourd_hui),
        ("dc", "", "", aujourd_hui),
        ("fb", "", "", aujourd_hui - timedelta(days=30)),
    ]
    assert tkc.liens.get(service="fb").adresse == "https://facebook.com/groups/FBSEDemoFacticeTKC"
    parakou = Communaute.objects.get(slug="tekken-parakou")
    assert parakou.presentation_fr
    assert not parakou.presentation_en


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
