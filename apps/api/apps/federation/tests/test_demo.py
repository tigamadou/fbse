from typing import Any

import pytest
from django.test import Client

from apps.federation import demo
from apps.federation.models import Commission, DateCle, Ligue, Mandat, Membre

pytestmark = pytest.mark.django_db


def nombres() -> tuple[int, ...]:
    return tuple(modele._default_manager.count() for modele in (DateCle, Membre, Commission, Ligue, Mandat))


def test_la_demonstration_remplit_la_federation(client: Client) -> None:
    demo.charger()

    assert nombres() == (6, 6, 3, 12, 1)
    assert Ligue.objects.filter(etat="active").count() == 9
    assert list(Mandat.objects.values_list("debut", "fin")) == [(2025, 2029)]
    presentation: Any = client.get("/api/v1/federation?langue=en").json()
    bureau: Any = client.get("/api/v1/federation/bureau?langue=en").json()
    traduits = [*presentation["dates"], *bureau["membres"], *bureau["commissions"]]
    assert {element["langue"] for element in traduits} == {"en"}
    assert {c["cle"]: c["valeur"] for c in presentation["chiffres"]}["departements"] == 12


def test_les_personnes_sont_fictives_et_sans_photo() -> None:
    demo.charger()

    assert set(Membre.objects.values_list("nom", flat=True)) == {"Prénom Nom"}
    assert set(Commission.objects.values_list("presidence", flat=True)) == {"Prénom Nom"}
    assert set(Ligue.objects.values_list("responsable", flat=True)) == {"Prénom Nom", ""}
    assert not Membre.objects.exclude(image=None).exists()


def test_la_demonstration_se_relance_sans_doublon() -> None:
    demo.charger()
    avant = nombres()
    membre = Membre.objects.get(fonction_fr="Président")
    attendue = membre.presentation_fr
    Membre.objects.filter(pk=membre.pk).update(presentation_fr="Altérée")

    demo.charger()

    assert nombres() == avant
    assert Membre.objects.get(pk=membre.pk).presentation_fr == attendue
