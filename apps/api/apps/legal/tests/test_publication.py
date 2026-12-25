from datetime import date
from typing import Any

import pytest

from apps.legal.lecture import derniere_publiee
from apps.legal.models import Version
from apps.legal.services import VersionRefusee, publier, publier_texte
from apps.legal.tests.fabriques import article, creer_version, donnees

pytestmark = pytest.mark.django_db


def test_publier() -> None:
    version = creer_version()

    assert publier(version).publiee
    assert Version.objects.get().publiee


def test_publier_deux_fois() -> None:
    version = creer_version(publiee=True)
    avant = Version.objects.values().get()

    assert publier(version).pk == version.pk
    assert Version.objects.values().get() == avant


def test_publier_une_version_disparue() -> None:
    version = creer_version()
    Version.objects.all().delete()

    with pytest.raises(VersionRefusee, match="n'existe plus"):
        publier(version)


def test_la_plus_recente_remplace() -> None:
    creer_version(numero="1.9", publiee=True)
    creer_version(numero="1.10", publiee=True)

    derniere = derniere_publiee("cgu")

    assert derniere is not None
    assert derniere.numero == "1.10"
    assert Version.objects.filter(publiee=True).count() == 2
    assert derniere_publiee("confidentialite") is None


def test_brouillon_depasse_refuse_a_la_publication() -> None:
    ancien = creer_version(numero="1.1")
    publier(creer_version(numero="1.2"))

    with pytest.raises(VersionRefusee, match="supérieur"):
        publier(ancien)

    assert not Version.objects.get(pk=ancien.pk).publiee


def test_publier_texte_rejouable() -> None:
    premiere = publier_texte(donnees())
    seconde = publier_texte(donnees())

    assert premiere.publiee
    assert premiere.pk == seconde.pk
    assert Version.objects.count() == 1


@pytest.mark.parametrize(
    "champs",
    [
        {"introduction_fr": "Autre."},
        {"articles_fr": [article(titre="Autre")]},
        {"mis_a_jour_le": date(2026, 9, 2)},
        {"provisoire": False},
        {"introduction_en": "Introduction.", "articles_en": [article()]},
    ],
    ids=["introduction", "article", "date", "provisoire", "anglais"],
)
def test_publier_texte_modifie_refuse(champs: dict[str, Any]) -> None:
    publier_texte(donnees())
    avant = Version.objects.values().get()

    with pytest.raises(VersionRefusee, match=r"^cgu 1\.0 est déjà publiée avec un autre contenu"):
        publier_texte(donnees(**champs))

    assert Version.objects.values().get() == avant


def test_publier_texte_reprend_un_brouillon() -> None:
    brouillon = creer_version()

    version = publier_texte(donnees(introduction_fr="Autre."))

    assert version.pk == brouillon.pk
    assert version.publiee
    assert Version.objects.values_list("introduction_fr", flat=True).get() == "Autre."
