from collections import Counter
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

import pytest
from django.utils import timezone

from apps.communautes.models import Communaute
from apps.jeux.models import Jeu
from apps.liens.models import Lien
from apps.lieux.models import Lieu
from apps.tournois.demo import charger
from apps.tournois.lecture import rattaches
from apps.tournois.models import Tournoi, TournoiJeu

pytestmark = pytest.mark.django_db

REFERENCE = date(2026, 10, 10)
ETAPE_3 = "open-national-tekken-8-etape-3"


def etape_3() -> Tournoi:
    return Tournoi.objects.get(slug=ETAPE_3)


def test_la_demonstration_se_charge_sans_les_jeux_au_prealable() -> None:
    charger()

    assert Tournoi.objects.count() == 13


def test_la_demonstration_montre_chaque_statut_attendu() -> None:
    charger(REFERENCE)

    assert Counter(Tournoi.objects.values_list("statut", flat=True)) == {
        "en-cours": 1,
        "inscriptions-ouvertes": 4,
        "a-venir": 3,
        "termine": 4,
        "brouillon": 1,
    }


def test_les_dates_de_demonstration_concordent_avec_le_statut() -> None:
    charger(REFERENCE)
    jour = REFERENCE

    for tournoi in Tournoi.objects.all():
        match tournoi.statut:
            case Tournoi.Statut.EN_COURS:
                assert tournoi.debut <= jour <= tournoi.fin, tournoi.slug
            case Tournoi.Statut.A_VENIR | Tournoi.Statut.INSCRIPTIONS_OUVERTES:
                assert tournoi.debut > jour, tournoi.slug
            case Tournoi.Statut.TERMINE:
                assert tournoi.fin < jour, tournoi.slug


def test_les_tournois_affichables_ont_une_photo_et_les_jeux_aucune() -> None:
    charger(REFERENCE)
    sans_photo = set(Tournoi.objects.filter(image__isnull=True).values_list("statut", flat=True))

    assert sans_photo == {"termine", "brouillon"}
    assert Tournoi.objects.filter(image__isnull=False).count() == 8
    assert not Jeu.objects.filter(image__isnull=False).exists()


def test_la_demonstration_se_relance_sans_doublon() -> None:
    charger(REFERENCE)
    charger(REFERENCE)

    assert Tournoi.objects.count() == 13
    assert TournoiJeu.objects.count() == 14
    premier = Tournoi.objects.get(slug="nuit-des-combattants").premier_jeu
    assert premier is not None
    assert premier.code == "SF6"


LIEUX_DES_TOURNOIS = {
    "open-national-tekken-8-etape-3": "Palais des Sports",
    "nuit-des-combattants": "Cyber Akpakpa",
    "coupe-du-benin-ea-fc-27": None,
    "championnat-national-mlbb-saison-1": None,
    "clash-royale-parakou-cup": "Espace Jeunes",
    "efootball-ligue-atlantique": "Salle Pahou",
    "open-national-tekken-8-etape-2": "Palais des Sports",
    "open-des-collines": None,
    "open-national-tekken-8-etape-1": "Palais des Sports",
    "tekken-cotonou-monthly-8": "Cyber Akpakpa",
    "coupe-de-l-oueme-tekken": None,
    "tekken-cotonou-monthly-10": "Cyber Akpakpa",
    "open-national-tekken-8-etape-4": "Palais des Congrès",
}


def test_les_tournois_de_demonstration_sont_rattaches_a_leur_lieu_et_communaute() -> None:
    charger(REFERENCE)
    charger(REFERENCE)

    tournois = Tournoi.objects.select_related("lieu_accueil", "communaute")
    assert len(tournois) == 13
    lieux = {t.slug: None if t.lieu_accueil is None else t.lieu_accueil.nom for t in tournois}
    assert lieux == LIEUX_DES_TOURNOIS
    assert {t.slug: t.communaute.slug for t in tournois if t.communaute is not None} == {
        "tekken-cotonou-monthly-8": "tekken-cotonou",
        "tekken-cotonou-monthly-10": "tekken-cotonou",
    }
    akpakpa = rattaches(Lieu.objects.get(nom="Cyber Akpakpa").tournois.all())
    assert (akpakpa.nombre, [t.slug for t in akpakpa.a_venir]) == (
        1,
        ["nuit-des-combattants", "tekken-cotonou-monthly-10"],
    )
    assert rattaches(Communaute.objects.get(slug="tekken-cotonou").tournois.all()).nombre == 1


def test_les_lieux_de_demonstration_suivent_le_modele() -> None:
    charger(REFERENCE)

    assert list(Tournoi.objects.filter(en_ligne=True).values_list("slug", flat=True)) == [
        "championnat-national-mlbb-saison-1"
    ]
    assert not Tournoi.objects.filter(lieu_accueil__isnull=False).exclude(lieu_fr="", lieu_en="", departement="")
    libres = Tournoi.objects.filter(lieu_accueil__isnull=True, en_ligne=False)
    assert dict(libres.values_list("slug", "departement")) == {
        "coupe-du-benin-ea-fc-27": "littoral",
        "coupe-de-l-oueme-tekken": "oueme",
        "open-des-collines": "collines",
    }


def test_la_relance_detache_un_tournoi_que_la_demonstration_ne_rattache_pas() -> None:
    charger(REFERENCE)
    Tournoi.objects.filter(slug="coupe-de-l-oueme-tekken").update(
        lieu_accueil=Lieu.objects.get(nom="Cyber Akpakpa"),
        communaute=Communaute.objects.get(slug="tekken-cotonou"),
        lieu_fr="",
        lieu_en="",
        departement="",
    )

    charger(REFERENCE)

    detache = Tournoi.objects.get(slug="coupe-de-l-oueme-tekken")
    assert (detache.lieu_accueil, detache.communaute) == (None, None)
    assert (detache.lieu_fr, detache.departement) == ("Porto-Novo", "oueme")


def test_la_relance_garde_les_epreuves_et_les_liens() -> None:
    charger(REFERENCE)
    epreuves = set(TournoiJeu.objects.values_list("pk", "tournoi_id", "jeu_id"))

    charger(REFERENCE)

    assert set(TournoiJeu.objects.values_list("pk", "tournoi_id", "jeu_id")) == epreuves
    assert len(epreuves) == 14
    cibles = list(Lien.objects.filter(prefixe="t").values_list("cible", flat=True))
    assert sorted(cibles) == sorted(str(pk) for pk in Tournoi.objects.values_list("pk", flat=True))
    etape_3 = Tournoi.objects.get(slug="open-national-tekken-8-etape-3")
    assert Lien.objects.get(prefixe="t", code="otk3").cible == str(etape_3.pk)


def test_le_championnat_mlbb_se_joue_en_teams_de_cinq() -> None:
    charger(REFERENCE)

    formats = {(e.jeu.code == "MLBB", e.participants, e.titulaires) for e in TournoiJeu.objects.select_related("jeu")}
    assert formats == {(True, "teams", 5), (False, "joueurs", None)}
    assert not Tournoi.objects.filter(homologue=True).exists()


@pytest.mark.parametrize("modifie", ["termine", "annule", "brouillon", "en-cours"])
def test_la_relance_retablit_un_statut_modifie(modifie: str) -> None:
    charger(REFERENCE)
    slugs = ["clash-royale-parakou-cup", "coupe-du-benin-ea-fc-27", "open-national-tekken-8-etape-2"]
    avant = dict(Tournoi.objects.values_list("slug", "statut"))
    Tournoi.objects.filter(slug__in=slugs).update(statut=modifie)

    charger(REFERENCE)

    assert dict(Tournoi.objects.values_list("slug", "statut")) == avant


def test_la_date_de_reference_date_tout() -> None:
    charger(REFERENCE)

    cloture = datetime(2026, 10, 9, 23, 59, tzinfo=ZoneInfo("Africa/Porto-Novo"))
    assert (etape_3().debut, etape_3().cloture_inscriptions) == (REFERENCE, cloture)


def test_sans_date_de_reference_le_jour_du_chargement_date_tout() -> None:
    charger()

    assert etape_3().debut == timezone.localdate()


def test_l_etape_3_est_complete() -> None:
    charger(REFERENCE)

    tournoi = etape_3()
    assert (tournoi.heure, tournoi.age_minimum, tournoi.participation) == (time(10), 13, 0)
    assert [epreuve.places for epreuve in tournoi.liaisons.all()] == [128]
    assert tournoi.etapes.count() == 3
    assert len(tournoi.points_reglement) == 4
    assert all(point["fr"] and point["en"] for point in tournoi.points_reglement)
    assert tournoi.reglement is not None
    assert tournoi.reglement.titre_fr == "Annexe 1 — Tekken 8"
    for champ in ("presentation", "accueil", "materiel", "spectateurs"):
        assert getattr(tournoi, f"{champ}_fr"), champ
        assert getattr(tournoi, f"{champ}_en"), champ
    assert (tournoi.accueil_fr, tournoi.materiel_fr, tournoi.spectateurs_fr) == (
        "9 h 00 – 9 h 45",
        "24 postes PS5 fournis",
        "Entrée libre et gratuite",
    )
    assert Lien.objects.get(prefixe="t", code="otk3").cible == str(tournoi.pk)


def test_le_championnat_mlbb_est_en_ligne_et_par_teams() -> None:
    charger(REFERENCE)

    tournoi = Tournoi.objects.get(slug="championnat-national-mlbb-saison-1")
    assert (tournoi.en_ligne, tournoi.lieu_accueil, tournoi.lieu_fr, tournoi.departement) == (True, None, "", "")
    assert [(e.titulaires, e.remplacants, e.places) for e in tournoi.liaisons.all()] == [(5, 1, 16)]
    assert (tournoi.debut, tournoi.fin - tournoi.debut) == (REFERENCE + timedelta(days=22), timedelta(days=42))


def test_les_places_et_les_ouvertures_des_autres_tournois() -> None:
    charger(REFERENCE)

    places = dict(TournoiJeu.objects.exclude(places=None).values_list("tournoi__slug", "places"))
    assert places == {
        ETAPE_3: 128,
        "nuit-des-combattants": 32,
        "coupe-du-benin-ea-fc-27": 128,
        "championnat-national-mlbb-saison-1": 16,
        "clash-royale-parakou-cup": 128,
        "efootball-ligue-atlantique": 64,
        "open-national-tekken-8-etape-2": 64,
        "tekken-cotonou-monthly-10": 48,
        "open-national-tekken-8-etape-4": 128,
    }
    assert TournoiJeu.objects.filter(tournoi__slug="nuit-des-combattants", places=32).count() == 2
    ouvertures = Tournoi.objects.exclude(ouverture_inscriptions=None)
    assert dict(ouvertures.values_list("slug", "ouverture_inscriptions")) == {
        "clash-royale-parakou-cup": REFERENCE + timedelta(days=10),
        "open-national-tekken-8-etape-4": REFERENCE + timedelta(days=10),
    }
