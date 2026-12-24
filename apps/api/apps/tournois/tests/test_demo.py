from collections import Counter

import pytest
from django.utils import timezone

from apps.jeux.models import Jeu
from apps.tournois.demo import charger
from apps.tournois.models import Tournoi, TournoiJeu

pytestmark = pytest.mark.django_db


def test_la_demonstration_se_charge_sans_les_jeux_au_prealable() -> None:
    charger()

    assert Tournoi.objects.count() == 8


def test_la_demonstration_montre_six_tournois_plus_un_brouillon_et_un_termine() -> None:
    charger()

    assert Counter(Tournoi.objects.values_list("statut", flat=True)) == {
        "en-cours": 1,
        "inscriptions-ouvertes": 3,
        "a-venir": 2,
        "termine": 1,
        "brouillon": 1,
    }


def test_les_dates_de_demonstration_concordent_avec_le_statut() -> None:
    charger()
    jour = timezone.localdate()

    for tournoi in Tournoi.objects.all():
        match tournoi.statut:
            case Tournoi.Statut.EN_COURS:
                assert tournoi.debut <= jour <= tournoi.fin, tournoi.slug
            case Tournoi.Statut.A_VENIR | Tournoi.Statut.INSCRIPTIONS_OUVERTES:
                assert tournoi.debut > jour, tournoi.slug
            case Tournoi.Statut.TERMINE:
                assert tournoi.fin < jour, tournoi.slug


def test_les_tournois_affichables_ont_une_photo_et_les_jeux_aucune() -> None:
    charger()
    sans_photo = set(Tournoi.objects.filter(image__isnull=True).values_list("statut", flat=True))

    assert sans_photo == {"termine", "brouillon"}
    assert Tournoi.objects.filter(image__isnull=False).count() == 6
    assert not Jeu.objects.filter(image__isnull=False).exists()


def test_la_demonstration_se_relance_sans_doublon() -> None:
    charger()
    charger()

    assert Tournoi.objects.count() == 8
    assert TournoiJeu.objects.count() == 9
    premier = Tournoi.objects.get(slug="nuit-des-combattants").premier_jeu
    assert premier is not None
    assert premier.code == "SF6"
