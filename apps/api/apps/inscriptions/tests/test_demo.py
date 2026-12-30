from collections.abc import Iterator
from datetime import date, timedelta

import pytest
from django.core.management import call_command
from django.db import connection, transaction
from django.db.models import Count, Q
from django.test.utils import CaptureQueriesContext
from pytest_django import DjangoDbBlocker

from apps.images.demo import photo_demo
from apps.inscriptions.demo import charger
from apps.inscriptions.joues import page_team
from apps.inscriptions.lecture import participants
from apps.inscriptions.models import Aligne, Inscription
from apps.inscriptions.nombres import COMPTEES, inscrits_par_epreuve, nombre_joues_team
from apps.joueurs import demo as demo_joueurs
from apps.joueurs import demo_inscrits
from apps.joueurs.models import Joueur
from apps.teams.models import Team
from apps.tournois.models import Tournoi, TournoiJeu

pytestmark = pytest.mark.django_db

REFERENCE = date(2026, 10, 10)
ETAPE_3 = "open-national-tekken-8-etape-3"
CACHES = demo_joueurs.MINEURS | demo_joueurs.MASQUES


def epreuve(slug: str, code: str) -> TournoiJeu:
    return TournoiJeu.objects.select_related("tournoi").get(tournoi__slug=slug, jeu__code=code)


def comptees(slug: str) -> list[Inscription]:
    lignes = Inscription.objects.filter(epreuve__tournoi__slug=slug, etat__in=COMPTEES)
    return list(lignes.select_related("joueur", "team"))


def pseudos_montres(ligne: TournoiJeu) -> list[str]:
    """Les pseudos de toutes les pages."""
    pseudos: list[str] = []
    numero, lus = 1, 0
    while True:
        page = participants(ligne, str(numero))
        for inscription in page.inscriptions:
            if inscription.joueur is not None:
                pseudos.append(inscription.joueur.pseudo)
        lus += len(page.inscriptions)
        if lus >= page.total:
            return pseudos
        numero += 1


@pytest.fixture(scope="class")
def demonstration(django_db_setup: None, django_db_blocker: DjangoDbBlocker) -> Iterator[None]:
    """Un chargement pour la classe : chaque test s'y déroule dans un point de reprise, annulé à sa fin."""
    with django_db_blocker.unblock(), transaction.atomic():
        charger(REFERENCE)
        yield
        transaction.set_rollback(True)


@pytest.mark.usefixtures("demonstration")
class TestDemonstrationChargee:
    def test_les_nombres_d_inscrits_par_epreuve(self) -> None:
        nombres = TournoiJeu.objects.annotate(
            nombre=Count("inscriptions", filter=Q(inscriptions__etat__in=COMPTEES))
        ).filter(nombre__gt=0)
        assert {(slug, code): n for slug, code, n in nombres.values_list("tournoi__slug", "jeu__code", "nombre")} == {
            (ETAPE_3, "TK8"): 112,
            ("nuit-des-combattants", "SF6"): 21,
            ("nuit-des-combattants", "TK8"): 20,
            ("coupe-du-benin-ea-fc-27", "FC27"): 96,
            ("tekken-cotonou-monthly-10", "TK8"): 18,
            ("open-national-tekken-8-etape-2", "TK8"): 64,
            ("open-national-tekken-8-etape-1", "TK8"): 32,
            ("tekken-cotonou-monthly-8", "TK8"): 16,
            ("coupe-de-l-oueme-tekken", "TK8"): 16,
            ("ligue-du-littoral-ea-fc-j6", "FC27"): 3,
            ("championnat-national-mlbb-saison-1", "MLBB"): 6,
            ("clash-royale-abomey-open", "CR"): 16,
            ("coupe-jeunes-ea-fc", "FC27"): 5,
        }

    def test_l_etape_3(self) -> None:
        ligne = epreuve(ETAPE_3, "TK8")

        assert inscrits_par_epreuve(ligne.tournoi) == {ligne.pk: 112}
        premiere, derniere = participants(ligne, "1"), participants(ligne, "3")
        assert (premiere.inscrits, premiere.non_affiches, premiere.total) == (112, 3, 109)
        assert (len(premiere.inscriptions), len(derniere.inscriptions)) == (48, 13)
        assert [i.tete_de_serie for i in premiere.inscriptions[:9]] == [1, 2, 3, 4, 5, 6, 7, 8, None]
        montres = pseudos_montres(ligne)
        assert len(montres) == 109
        assert "Kpakpato" in montres
        lignes = Inscription.objects.filter(epreuve=ligne)
        assert set(lignes.filter(joueur__pseudo__in=CACHES).values_list("joueur__pseudo", flat=True)) == {
            "Masque_Demo",
            "Mini_Striker",
            "Kiki229",
        }
        retiree = lignes.select_related("joueur").get(etat="retiree")
        assert retiree.joueur is not None
        assert retiree.joueur.pseudo not in montres
        assert lignes.filter(etat="presente").count() == 40
        assert set(lignes.values_list("origine", flat=True)) == {"federation", "sur-place"}

    def test_la_premiere_page_de_l_etape_3_a_des_photos(self) -> None:
        premiere = participants(epreuve(ETAPE_3, "TK8"), "1").inscriptions

        photos = [inscription.joueur.image_id is not None for inscription in premiere if inscription.joueur is not None]
        assert (len(photos), sum(photos) >= 24, photos[:8]) == (48, True, [True] * 8)
        assert not Joueur.objects.filter(pseudo__in=demo_joueurs.MINEURS - {"Dossou_FC"}, image__isnull=False).exists()

    def test_aucune_epreuve_ne_depasse_ses_places(self) -> None:
        for ligne in TournoiJeu.objects.exclude(places=None):
            nombre = Inscription.objects.filter(epreuve=ligne, etat__in=COMPTEES).count()
            assert nombre <= (ligne.places or 0), str(ligne.pk)
        complet = epreuve("clash-royale-abomey-open", "CR")
        assert (inscrits_par_epreuve(complet.tournoi)[complet.pk], complet.places) == (16, 16)

    def test_kpakpato_est_des_tournois_passes_de_tekken(self) -> None:
        for slug in (
            "open-national-tekken-8-etape-2",
            "open-national-tekken-8-etape-1",
            "tekken-cotonou-monthly-8",
            "coupe-de-l-oueme-tekken",
        ):
            assert "Kpakpato" in [i.joueur.pseudo for i in comptees(slug) if i.joueur], slug
            assert {i.origine for i in comptees(slug)} == {"federation"}

    def test_la_coupe_jeunes_ne_montre_personne(self) -> None:
        page = participants(epreuve("coupe-jeunes-ea-fc", "FC27"), "1")

        assert (page.inscrits, page.non_affiches, page.total, page.inscriptions) == (5, 5, 0, [])
        assert {i.joueur.pseudo for i in comptees("coupe-jeunes-ea-fc") if i.joueur} == demo_joueurs.MINEURS

    def test_aucun_mineur_ni_masque_n_est_montre(self) -> None:
        for ligne in TournoiJeu.objects.select_related("tournoi"):
            assert not CACHES & set(pseudos_montres(ligne)), str(ligne.pk)

    def test_les_teams(self) -> None:
        saison = comptees("championnat-national-mlbb-saison-1")
        assert [i.alignes.filter(titulaire=True).count() for i in saison] == [5] * 6
        assert sorted(i.alignes.filter(titulaire=False).count() for i in saison) == [0, 0, 0, 0, 0, 1]
        assert {i.origine for i in saison} == {"federation"}
        ligue = {i.team.tag: i for i in comptees("ligue-du-littoral-ea-fc-j6") if i.team}
        assert {
            tag: sorted(a.joueur.pseudo for a in i.alignes.select_related("joueur")) for tag, i in ligue.items()
        } == {
            "CTN": ["Akpovi", "Dossou_FC"],
            "OUI": ["Codjo", "Tchokpon"],
            "ABM": ["Coffi_FC", "Sans_Age"],
        }

    def test_la_ligue_montre_ctn_et_oui_et_compte_abm(self) -> None:
        ligne = epreuve("ligue-du-littoral-ea-fc-j6", "FC27")

        page = participants(ligne, "1")

        assert (page.inscrits, page.non_affiches, page.total) == (3, 1, 2)
        assert sorted(i.team.tag for i in page.inscriptions if i.team) == ["CTN", "OUI"]
        for tag, joue in (("CTN", True), ("OUI", True), ("ABM", False)):
            team = Team.objects.annotate(nombre=nombre_joues_team()).get(tag=tag)
            slugs = [tournoi.slug for tournoi in page_team(team, "").tournois]
            assert ("ligue-du-littoral-ea-fc-j6" in slugs) is joue, tag
            assert team.__dict__["nombre"] == page_team(team, "").total
        assert Team.objects.annotate(nombre=nombre_joues_team()).get(tag="ABM").__dict__["nombre"] == 0

    def test_les_six_teams_du_championnat_restent_montrees(self) -> None:
        page = participants(epreuve("championnat-national-mlbb-saison-1", "MLBB"), "1")

        assert (page.inscrits, page.non_affiches, page.total) == (6, 0, 6)


def test_les_photos_prennent_les_tetes_de_serie() -> None:
    inscrits = demo_inscrits.charger()
    dernier = inscrits[-1]
    Joueur.objects.filter(pk__in=[joueur.pk for joueur in inscrits[:-1]]).update(image=None)

    charger(REFERENCE)

    assert Inscription.objects.get(epreuve=epreuve(ETAPE_3, "TK8"), joueur=dernier).tete_de_serie == 1


def test_la_relance_apres_l_ajout_d_une_photo() -> None:
    # Une base chargée quand les joueurs ajoutés n'avaient pas de photo : en poser une change l'ordre des tirages
    inscrits = demo_inscrits.charger()
    Joueur.objects.filter(pk__in=[joueur.pk for joueur in inscrits]).update(image=None)
    charger(REFERENCE)
    vortex = Joueur.objects.get(pseudo="Vortex_GG")
    assert not Inscription.objects.filter(epreuve=epreuve(ETAPE_3, "TK8"), joueur=vortex).exists()
    Joueur.objects.filter(pk=vortex.pk).update(image=photo_demo(1))
    avant = etat()

    charger(REFERENCE)

    assert etat() == avant


def etat() -> tuple[list[object], list[object]]:
    return (
        list(Inscription.objects.order_by("pk").values_list("pk", "etat", "origine", "tete_de_serie", "inscrite_le")),
        list(Aligne.objects.order_by("pk").values_list("pk", "inscription_id", "joueur_id")),
    )


def test_la_relance() -> None:
    charger(REFERENCE)
    avant = etat()

    with CaptureQueriesContext(connection) as requetes:
        charger(REFERENCE)

    tables = ('"inscriptions_inscription"', '"inscriptions_aligne"')
    ecritures = [
        requete["sql"]
        for requete in requetes.captured_queries
        if requete["sql"].startswith(("INSERT", "UPDATE", "DELETE")) and any(t in requete["sql"] for t in tables)
    ]
    assert ecritures == []
    assert etat() == avant

    charger(REFERENCE + timedelta(days=3))

    assert etat() == avant
    assert Tournoi.objects.get(slug=ETAPE_3).debut == REFERENCE + timedelta(days=3)


def test_donnees_demo_charge_tout_deux_fois() -> None:
    call_command("donnees_demo")
    avant = etat()

    call_command("donnees_demo")

    assert etat() == avant
    assert inscrits_par_epreuve(Tournoi.objects.get(slug=ETAPE_3)) == {epreuve(ETAPE_3, "TK8").pk: 112}
