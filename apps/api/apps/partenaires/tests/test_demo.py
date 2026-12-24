from collections import Counter

import pytest

from apps.images.demo import photo_demo
from apps.partenaires.demo import charger
from apps.partenaires.models import Partenaire
from apps.partenaires.tests.fabriques import creer_partenaire

pytestmark = pytest.mark.django_db

# Les six de la spec 2a, que l'accueil montre en premier
PREMIERS = [
    "Ministère de tutelle (démo)",
    "Comité sportif (démo)",
    "Instance internationale (démo)",
    "Confédération régionale (démo)",
    "Opérateur mobile (démo)",
    "Équipementier (démo)",
]


def test_la_demonstration_cree_quatorze_partenaires_sans_logo() -> None:
    charger()

    partenaires = list(Partenaire.objects.order_by("ordre"))
    assert [p.ordre for p in partenaires] == list(range(1, 15))
    assert all(p.nom.endswith("(démo)") for p in partenaires)
    assert [p.nom for p in partenaires[:6]] == PREMIERS
    effectifs = Counter(p.niveau for p in partenaires)
    assert [effectifs[niveau] for niveau in Partenaire.Niveau.values] == [3, 3, 4, 4]
    assert all(p.description_fr and p.description_en for p in partenaires)
    assert all(p.lien == "" or p.lien.startswith("https://example.org/") for p in partenaires)
    assert [p.lien for p in partenaires].count("") == 1
    assert not Partenaire.objects.filter(image__isnull=False).exists()


def test_la_demonstration_se_relance_sans_doublon() -> None:
    charger()
    charger()

    assert Partenaire.objects.count() == 14


def test_la_demonstration_classe_les_partenaires_deja_la_et_garde_leur_logo() -> None:
    image = photo_demo(1)
    existant = creer_partenaire(nom="Comité sportif (démo)", image=image)

    charger()

    existant.refresh_from_db()
    assert (existant.niveau, existant.image) == ("federations", image)
