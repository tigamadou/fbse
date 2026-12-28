from collections import Counter
from collections.abc import Iterator
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

import pytest
from django.db import transaction
from django.utils import timezone
from pytest_django import DjangoDbBlocker

from apps.communautes.models import Communaute
from apps.jeux.models import Jeu
from apps.liens.models import Lien
from apps.lieux.models import Lieu
from apps.textes import demo as demo_textes_officiels
from apps.textes.models import Document
from apps.tournois.demo import charger
from apps.tournois.lecture import rattaches
from apps.tournois.models import Tournoi, TournoiJeu

pytestmark = pytest.mark.django_db

REFERENCE = date(2026, 10, 10)
ETAPE_3 = "open-national-tekken-8-etape-3"


def etape_3() -> Tournoi:
    return Tournoi.objects.get(slug=ETAPE_3)


@pytest.fixture(scope="class")
def demonstration(django_db_setup: None, django_db_blocker: DjangoDbBlocker) -> Iterator[None]:
    """Un chargement pour la classe : chaque test s'y déroule dans un point de reprise, annulé à sa fin."""
    with django_db_blocker.unblock(), transaction.atomic():
        charger(REFERENCE)
        yield
        transaction.set_rollback(True)


@pytest.mark.usefixtures("demonstration")
class TestDemonstrationChargee:
    def test_la_demonstration_montre_chaque_statut_attendu(self) -> None:
        assert Counter(Tournoi.objects.values_list("statut", flat=True)) == {
            "en-cours": 1,
            "inscriptions-ouvertes": 6,
            "a-venir": 16,
            "termine": 5,
            "annule": 1,
            "brouillon": 1,
        }

    def test_les_dates_de_demonstration_concordent_avec_le_statut(self) -> None:
        jour = REFERENCE

        for tournoi in Tournoi.objects.all():
            match tournoi.statut:
                case Tournoi.Statut.EN_COURS:
                    assert tournoi.debut <= jour <= tournoi.fin, tournoi.slug
                case Tournoi.Statut.A_VENIR | Tournoi.Statut.INSCRIPTIONS_OUVERTES:
                    assert tournoi.debut > jour, tournoi.slug
                case Tournoi.Statut.TERMINE:
                    assert tournoi.fin < jour, tournoi.slug

    def test_les_tournois_affichables_ont_une_photo_et_les_jeux_aucune(self) -> None:
        sans_photo = set(Tournoi.objects.filter(image__isnull=True).values_list("statut", flat=True))

        assert sans_photo == {"termine", "brouillon", "a-venir"}
        assert Tournoi.objects.filter(image__isnull=False).count() == 24
        assert not Jeu.objects.filter(image__isnull=False).exists()

    def test_les_lieux_de_demonstration_suivent_le_modele(self) -> None:
        assert set(Tournoi.objects.filter(en_ligne=True).values_list("slug", flat=True)) == {
            "championnat-national-mlbb-saison-1",
            "ligue-en-ligne-clash-royale",
        }
        assert not Tournoi.objects.filter(lieu_accueil__isnull=False).exclude(lieu_fr="", lieu_en="", departement="")
        libres = Tournoi.objects.filter(lieu_accueil__isnull=True, en_ligne=False)
        assert dict(libres.values_list("slug", "departement")) == {
            "coupe-du-benin-ea-fc-27": "littoral",
            "coupe-de-l-oueme-tekken": "oueme",
            "open-des-collines": "collines",
            "open-de-ouidah": "atlantique",
            "efootball-coupe-des-collines-j2": "collines",
            "coupe-jeunes-ea-fc": "littoral",
            "girls-level-up-open": "littoral",
            "tournoi-des-veterans": "mono",
            "festival-gaming-d-abomey": "zou",
            "fgc-benin-finale": "littoral",
            "open-de-lokossa": "mono",
            "mlbb-cup-porto-novo": "oueme",
            "open-de-natitingou": "atacora",
            "nuit-du-versus": "borgou",
        }

    def test_les_championnats_se_jouent_en_teams(self) -> None:
        teams = TournoiJeu.objects.filter(participants="teams")
        assert {slug: (t, r) for slug, t, r in teams.values_list("tournoi__slug", "titulaires", "remplacants")} == {
            "championnat-national-mlbb-saison-1": (5, 1),
            "mlbb-cup-porto-novo": (5, 1),
            "ligue-du-littoral-ea-fc-j6": (2, 0),
        }
        assert not TournoiJeu.objects.filter(participants="joueurs", titulaires__isnull=False).exists()

    def test_la_date_de_reference_date_tout(self) -> None:
        cloture = datetime(2026, 10, 9, 23, 59, tzinfo=ZoneInfo("Africa/Porto-Novo"))
        assert (etape_3().debut, etape_3().cloture_inscriptions) == (REFERENCE, cloture)

    def test_l_etape_3_est_complete(self) -> None:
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

    def test_le_championnat_mlbb_est_en_ligne_et_par_teams(self) -> None:
        tournoi = Tournoi.objects.get(slug="championnat-national-mlbb-saison-1")
        assert (tournoi.en_ligne, tournoi.lieu_accueil, tournoi.lieu_fr, tournoi.departement) == (True, None, "", "")
        assert [(e.titulaires, e.remplacants, e.places) for e in tournoi.liaisons.all()] == [(5, 1, 16)]
        assert (tournoi.debut, tournoi.fin - tournoi.debut) == (REFERENCE + timedelta(days=22), timedelta(days=42))

    def test_les_places_et_les_ouvertures_des_autres_tournois(self) -> None:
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
            "ligue-du-littoral-ea-fc-j6": 16,
            "clash-royale-abomey-open": 16,
            "coupe-jeunes-ea-fc": 16,
        }
        assert TournoiJeu.objects.filter(tournoi__slug="nuit-des-combattants", places=32).count() == 2
        ouvertures = Tournoi.objects.exclude(ouverture_inscriptions=None)
        assert dict(ouvertures.values_list("slug", "ouverture_inscriptions")) == {
            "clash-royale-parakou-cup": REFERENCE + timedelta(days=10),
            "open-national-tekken-8-etape-4": REFERENCE + timedelta(days=10),
        }

    def test_deux_pages_d_annuaire(self) -> None:
        annonces = Tournoi.objects.filter(statut__in=["en-cours", "a-venir", "inscriptions-ouvertes"])
        assert annonces.count() == 23

    def test_le_calendrier_couvre_octobre_a_decembre_2026(self) -> None:
        debuts = debuts_par_slug().values()
        assert {debut.month for debut in debuts} >= {10, 11, 12}
        assert max(Tournoi.objects.values_list("fin", flat=True)) <= date(2026, 12, 31)
        assert Counter(debuts)[date(2026, 11, 28)] == 4
        occupes = {
            debut + timedelta(days=rang)
            for debut, fin in Tournoi.objects.values_list("debut", "fin")
            for rang in range((fin - debut).days + 1)
        }
        assert {date(2026, 10, jour) for jour in range(1, 32)} - occupes

    def test_les_cas_du_paragraphe_13(self) -> None:
        def tournoi(slug: str) -> Tournoi:
            return Tournoi.objects.get(slug=slug)

        festival = tournoi("festival-gaming-d-abomey")
        assert [e.jeu.code for e in festival.liaisons.select_related("jeu")] == ["SF6", "FC27", "eFB"]
        ligue = tournoi("ligue-en-ligne-clash-royale")
        assert (ligue.en_ligne, ligue.fin - ligue.debut) == (True, timedelta(days=28))
        annule = tournoi("open-de-ouidah")
        assert (annule.statut, bool(annule.annulation_fr), bool(annule.annulation_en)) == ("annule", True, True)
        assert tournoi("open-des-collines").statut == "brouillon"
        sans = tournoi("efootball-coupe-des-collines-j2")
        assert (sans.image, sans.heure) == (None, None)
        assert tournoi("coupe-jeunes-ea-fc").categorie == "jeunes"
        assert tournoi("girls-level-up-open").categorie == "feminin"
        assert tournoi("tournoi-des-veterans").categorie == "veterans"
        homologues = Tournoi.objects.filter(homologue=True)
        assert set(homologues.values_list("slug", "officiel")) == {
            ("ligue-du-littoral-ea-fc-j6", False),
            ("porto-novo-showdown-ii", False),
        }
        assert dict(Tournoi.objects.exclude(participation=0).values_list("slug", "participation")) == {
            "porto-novo-showdown-ii": 2000
        }

    def test_rien_ne_passe_devant_l_accueil_ni_la_page_de_tekken(self) -> None:
        ajoutes = Tournoi.objects.exclude(slug__in=list(LIEUX_DES_TOURNOIS)[:13])

        assert ajoutes.count() == 17
        assert not ajoutes.filter(statut="en-cours").exists()
        annonces = ajoutes.filter(statut__in=["a-venir", "inscriptions-ouvertes"])
        assert not annonces.filter(debut__lt=REFERENCE + timedelta(days=36))
        tekken = ajoutes.filter(liaisons__jeu__code="TK8")
        assert not tekken.filter(statut="termine").exists()
        assert not tekken.filter(debut__lt=REFERENCE + timedelta(days=50))


def test_seule_l_annexe_est_publiee_et_les_textes_officiels_la_reprennent() -> None:
    charger(REFERENCE)

    annexe = Document.objects.get()
    assert (annexe.titre_fr, annexe.publie) == ("Annexe 1 — Tekken 8", True)
    avant = (annexe.pk, annexe.famille, annexe.ordre, annexe.titre_en, annexe.version, annexe.adopte_le)

    demo_textes_officiels.charger()

    assert Document.objects.count() == len(demo_textes_officiels.DOCUMENTS)
    annexe = Document.objects.get(titre_fr="Annexe 1 — Tekken 8")
    assert (annexe.pk, annexe.famille, annexe.ordre, annexe.titre_en, annexe.version, annexe.adopte_le) == avant
    assert avant[1:3] == ("reglement-sportif", 2)


def test_la_demonstration_se_charge_sans_les_jeux_au_prealable() -> None:
    charger()

    assert Tournoi.objects.count() == 30


def test_la_demonstration_se_relance_sans_doublon() -> None:
    charger(REFERENCE)
    charger(REFERENCE)

    assert Tournoi.objects.count() == 30
    assert TournoiJeu.objects.count() == 34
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
    "ligue-du-littoral-ea-fc-j6": "Cyber Akpakpa",
    "open-de-ouidah": None,
    "clash-royale-abomey-open": "Espace Culturel",
    "efootball-coupe-des-collines-j2": None,
    "coupe-jeunes-ea-fc": None,
    "porto-novo-showdown-ii": "Centre Songhaï",
    "girls-level-up-open": None,
    "tournoi-des-veterans": None,
    "festival-gaming-d-abomey": None,
    "ligue-en-ligne-clash-royale": None,
    "fgc-benin-finale": None,
    "open-de-lokossa": None,
    "mlbb-cup-porto-novo": None,
    "open-de-natitingou": None,
    "nuit-du-versus": None,
    "coupe-de-fin-d-annee-ea-fc": "Espace Jeunes",
    "grand-final-de-la-saison": "Palais des Congrès",
}


def test_les_tournois_de_demonstration_sont_rattaches_a_leur_lieu_et_communaute() -> None:
    charger(REFERENCE)
    charger(REFERENCE)

    tournois = Tournoi.objects.select_related("lieu_accueil", "communaute")
    assert len(tournois) == 30
    lieux = {t.slug: None if t.lieu_accueil is None else t.lieu_accueil.nom for t in tournois}
    assert lieux == LIEUX_DES_TOURNOIS
    assert {t.slug: t.communaute.slug for t in tournois if t.communaute is not None} == {
        "tekken-cotonou-monthly-8": "tekken-cotonou",
        "tekken-cotonou-monthly-10": "tekken-cotonou",
        "girls-level-up-open": "girls-level-up",
        "ligue-en-ligne-clash-royale": "clash-royale-benin",
        "fgc-benin-finale": "fgc-benin",
    }
    akpakpa = rattaches(Lieu.objects.get(nom="Cyber Akpakpa").tournois.all())
    assert (akpakpa.nombre, [t.slug for t in akpakpa.a_venir]) == (
        2,
        ["nuit-des-combattants", "tekken-cotonou-monthly-10"],
    )
    assert rattaches(Communaute.objects.get(slug="tekken-cotonou").tournois.all()).nombre == 1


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
    tournois = set(Tournoi.objects.values_list("pk", "slug"))
    codes = set(Lien.objects.filter(prefixe="t").values_list("cible", "code"))

    charger(REFERENCE)

    assert set(TournoiJeu.objects.values_list("pk", "tournoi_id", "jeu_id")) == epreuves
    assert len(epreuves) == 34
    assert set(Tournoi.objects.values_list("pk", "slug")) == tournois
    assert set(Lien.objects.filter(prefixe="t").values_list("cible", "code")) == codes
    cibles = list(Lien.objects.filter(prefixe="t").values_list("cible", flat=True))
    assert sorted(cibles) == sorted(str(pk) for pk in Tournoi.objects.values_list("pk", flat=True))
    etape_3 = Tournoi.objects.get(slug="open-national-tekken-8-etape-3")
    assert Lien.objects.get(prefixe="t", code="otk3").cible == str(etape_3.pk)


@pytest.mark.parametrize("modifie", ["termine", "annule", "brouillon", "en-cours"])
def test_la_relance_retablit_un_statut_modifie(modifie: str) -> None:
    charger(REFERENCE)
    slugs = ["clash-royale-parakou-cup", "coupe-du-benin-ea-fc-27", "open-national-tekken-8-etape-2"]
    avant = dict(Tournoi.objects.values_list("slug", "statut"))
    Tournoi.objects.filter(slug__in=slugs).update(statut=modifie)

    charger(REFERENCE)

    assert dict(Tournoi.objects.values_list("slug", "statut")) == avant


def test_sans_date_de_reference_le_jour_du_chargement_date_tout() -> None:
    charger()

    assert etape_3().debut == timezone.localdate()


def debuts_par_slug() -> dict[str, date]:
    return dict(Tournoi.objects.values_list("slug", "debut"))


def test_un_tournoi_annule_le_reste_avec_ses_phrases_apres_deux_chargements() -> None:
    charger(REFERENCE)
    champs = ("statut", "annulation_fr", "annulation_en")
    annule = Tournoi.objects.filter(slug="open-de-ouidah")
    avant = list(annule.values_list(*champs))

    charger(REFERENCE)

    assert list(annule.values_list(*champs)) == avant
    assert avant[0][0] == "annule"
    assert all(avant[0])
