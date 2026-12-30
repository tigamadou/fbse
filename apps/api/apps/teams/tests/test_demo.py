from collections.abc import Iterator
from datetime import date

import pytest
from django.core.management import call_command
from django.db import transaction
from django.test import Client
from pytest_django import DjangoDbBlocker

from apps.associations.models import Association
from apps.joueurs import demo as demo_joueurs
from apps.joueurs.lecture import affichables
from apps.joueurs.models import JeuDuJoueur, Joueur
from apps.liens.models import Lien
from apps.selections import demo as demo_selections
from apps.teams import demo
from apps.teams.models import Passage, Team

pytestmark = pytest.mark.django_db

TAGS = {"CTN", "ATL", "PNV", "BRG", "AKP", "OUE", "OUI", "PKU", "GRL", "DSZ", "ABM", "NAT", "VIDE"}


def listes_de_jeux() -> list[tuple[str, str]]:
    return list(JeuDuJoueur.objects.order_by("joueur__slug", "ordre").values_list("joueur__slug", "jeu__slug"))


def etat() -> list[object]:
    return [
        *Team.objects.order_by("tag").values_list(
            "pk", "tag", "nom", "slug", "ville", "departement", "creation", "association_id"
        ),
        *Team.objects.order_by("tag", "jeux__ordre").values_list("tag", "jeux__jeu__slug"),
        *Passage.objects.order_by("pk").values_list(
            "pk", "team_id", "joueur_id", "role", "jeu_id", "capitaine", "entree", "sortie"
        ),
        *Lien.objects.filter(prefixe__in=["j", "e"]).order_by("prefixe", "cible").values_list("prefixe", "code"),
        *listes_de_jeux(),
    ]


@pytest.fixture(scope="class")
def teams_chargees(django_db_setup: None, django_db_blocker: DjangoDbBlocker) -> Iterator[None]:
    """Un chargement pour la classe : chaque test s'y déroule dans un point de reprise, annulé à sa fin."""
    with django_db_blocker.unblock(), transaction.atomic():
        demo.charger()
        yield
        transaction.set_rollback(True)


@pytest.mark.usefixtures("teams_chargees")
class TestTeamsChargees:
    def test_cotonou_titans(self) -> None:
        team = Team.objects.get(tag="CTN")

        assert (team.nom, team.ville, team.departement, team.creation) == (
            "Cotonou Titans",
            "Cotonou",
            "littoral",
            date(2025, 1, 1),
        )
        assert [ligne.jeu.slug for ligne in team.jeux.all()] == ["ea-fc-27", "tekken-8", "street-fighter-6"]
        attendus = [
            ("Kpakpato", "joueur", "tekken-8", True, "01.2026", None),
            ("Sika", "joueur", "street-fighter-6", False, "02.2026", None),
            ("Yémalin", "joueur", "tekken-8", False, "09.2025", None),
            ("Agbo", "joueur", "clash-royale", False, "04.2025", "12.2025"),
            ("Akpovi", "joueur", "ea-fc-27", False, "06.2025", None),
            ("Hadoken229", "joueur", "street-fighter-6", False, "03.2025", None),
            ("Tchokpon", "joueur", "ea-fc-27", False, "01.2025", "08.2025"),
            ("Dossou_FC", "joueur", "ea-fc-27", False, "01.2025", None),
            ("Maxi10", "joueur", "ea-fc-27", False, "01.2025", None),
            ("Nonvidé", "manager", None, False, "01.2025", None),
        ]
        passages = team.passages.values_list("joueur__pseudo", "role", "jeu__slug", "capitaine", "entree", "sortie")
        assert sorted(passages, key=str) == sorted(
            (
                (pseudo, role, jeu, capitaine, mois(entree), sortie and mois(sortie))
                for pseudo, role, jeu, capitaine, entree, sortie in attendus
            ),
            key=str,
        )
        membres = Joueur.objects.filter(passages__team=team, passages__sortie=None).distinct()
        assert membres.count() == 8
        assert [joueur.pseudo for joueur in membres.exclude(pk__in=affichables().values("pk"))] == ["Dossou_FC"]

    def test_un_seul_club_avec_deux_teams(self) -> None:
        affiliees = Team.objects.exclude(association=None).order_by("tag").values_list("tag", "association__slug")

        assert list(affiliees) == [("AKP", "cotonou-esports-club"), ("CTN", "cotonou-esports-club")]
        assert Association.objects.count() == 7
        assert Association.objects.filter(publiee=True).count() == 6
        assert not Team.objects.filter(association__publiee=False).exists()


@pytest.fixture(scope="class")
def tout_charge(django_db_setup: None, django_db_blocker: DjangoDbBlocker) -> Iterator[None]:
    """Un chargement pour la classe : chaque test s'y déroule dans un point de reprise, annulé à sa fin."""
    with django_db_blocker.unblock(), transaction.atomic():
        call_command("donnees_demo")
        yield
        transaction.set_rollback(True)


@pytest.mark.usefixtures("tout_charge")
class TestToutCharge:
    @pytest.mark.parametrize(
        ("q", "trouves"),
        [
            ("ahouansou", ["Kpakpato"]),
            ("Rodrigue Ahou", ["Kpakpato"]),
            ("kpakpato rodrigue", ["Kpakpato"]),
            ("houessou", ["Akpovi", "Coffi_FC"]),
            ("vodounon", []),
        ],
    )
    def test_les_joueurs_se_cherchent_par_leur_nom(self, client: Client, q: str, trouves: list[str]) -> None:
        annuaire = client.get("/api/v1/joueurs", {"q": q}).json()

        assert [ligne["pseudo"] for ligne in annuaire["joueurs"]] == trouves
        assert annuaire["total"] == len(trouves)


def test_la_demonstration_se_relance_sans_doublon() -> None:
    demo.charger()
    avant = etat()

    demo.charger()

    assert etat() == avant
    assert Team.objects.count() == 13
    assert set(Team.objects.values_list("tag", flat=True)) == TAGS
    assert Lien.objects.filter(prefixe="e").count() == 13


def mois(valeur: str) -> date:
    numero, annee = valeur.split(".")
    return date(int(annee), int(numero), 1)


def test_les_cas_limites() -> None:
    demo.charger()
    demo_selections.charger()

    vide = Team.objects.get(tag="VIDE")
    assert not vide.passages.exists()
    assert not vide.jeux.exists()
    double = Passage.objects.filter(joueur__pseudo="Double_Jeu", sortie=None)
    assert sorted(double.values_list("team__tag", "role")) == [
        ("BRG", "entraineur"),
        ("BRG", "joueur"),
        ("PKU", "joueur"),
    ]
    retour = Passage.objects.filter(joueur__pseudo="Retour_Demo", team__tag="PNV").order_by("entree")
    assert list(retour.values_list("sortie", flat=True)) == [date(2025, 6, 1), None]
    assert affichables().count() == 35
    absents = Joueur.objects.exclude(pk__in=affichables().values("pk"))
    assert set(absents.values_list("pseudo", flat=True)) == {
        "Dossou_FC",
        "Mini_Striker",
        "Kiki229",
        "Lys",
        "Sans_Age",
        "Masque_Demo",
    }


def test_les_passages_n_ajoutent_aucun_jeu_aux_joueurs() -> None:
    demo_joueurs.charger()
    avant = listes_de_jeux()

    demo.charger()

    assert listes_de_jeux() == avant


def test_toute_la_demonstration_se_relance(client: Client) -> None:
    call_command("donnees_demo")
    avant = listes_de_jeux()

    call_command("donnees_demo")

    reponse = client.get("/api/v1/liens/e/ctn/aller")
    assert (reponse.status_code, reponse["Location"]) == (302, "/teams/cotonou-titans")
    assert listes_de_jeux() == avant
