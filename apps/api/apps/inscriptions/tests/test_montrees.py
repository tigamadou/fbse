"""La team montrée dans une épreuve (spec 4a, § 6) : assez de joueurs affichables pour ses titulaires à la date de
référence. La liste des participants, les tournois d'une team et leur nombre suivent la même règle."""

from datetime import date, timedelta
from typing import Any

import pytest
from django.db import connection
from django.test.utils import CaptureQueriesContext
from django.utils import timezone

from apps.inscriptions.joues import page_team, resume_team
from apps.inscriptions.lecture import participants
from apps.inscriptions.nombres import nombre_joues_team
from apps.inscriptions.tests.fabriques import aligner, creer_epreuve, creer_inscription
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.models import Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.teams.models import Passage, Team
from apps.teams.tests.donnees import CAS, creer_retenu
from apps.teams.tests.fabriques import creer_passage, creer_team
from apps.tournois.models import Tournoi, TournoiJeu

pytestmark = pytest.mark.django_db

# Un tournoi passé, au milieu d'un mois
DEBUT = date(2025, 3, 14)


def epreuve(titulaires: int = 2, *, remplacants: int = 0, debut: date = DEBUT, **champs: Any) -> TournoiJeu:
    valeurs: dict[str, Any] = {"statut": Tournoi.Statut.TERMINE, "debut": debut, "fin": debut} | champs
    return creer_epreuve("teams", titulaires=titulaires, remplacants=remplacants, **valeurs)


def membre(
    team: Team,
    cible: TournoiJeu,
    joueur: Joueur | None = None,
    *,
    entree: date = date(2025, 1, 1),
    sortie: date | None = None,
    **champs: Any,
) -> Joueur:
    joueur = joueur or creer_joueur()
    valeurs: dict[str, Any] = {"role": Passage.Role.JOUEUR, "jeu": cible.jeu} | champs
    creer_passage(team, joueur, entree=entree, sortie=sortie, **valeurs)
    return joueur


def inscrite(cible: TournoiJeu, **champs: Any) -> Team:
    team = creer_team(**champs)
    creer_inscription(cible, team=team)
    return team


def listee(cible: TournoiJeu, team: Team) -> bool:
    return team.pk in [i.team_id for i in participants(cible, "1").inscriptions]


def montree(cible: TournoiJeu, team: Team) -> bool:
    """La liste, la page, la fiche et le nombre disent la même chose."""
    attendu = listee(cible, team)
    nombre = Team.objects.annotate(n=nombre_joues_team()).values_list("n", flat=True).get(pk=team.pk)
    assert (page_team(team, "").total, resume_team(team).nombre, nombre) == (int(attendu),) * 3
    assert [t.pk for t in page_team(team, "").tournois] == ([cible.tournoi_id] if attendu else [])
    return attendu


@pytest.mark.parametrize("titulaires", [1, 3])
@pytest.mark.parametrize("manque", [0, 1])
def test_il_faut_autant_de_joueurs_que_de_titulaires(titulaires: int, manque: int) -> None:
    cible = epreuve(titulaires)
    team = inscrite(cible)
    for _ in range(titulaires - manque):
        membre(team, cible)

    assert montree(cible, team) is (manque == 0)


@pytest.mark.parametrize("cas", CAS)
def test_un_joueur_retenu_ne_compte_pas(cas: str) -> None:
    cible = epreuve()
    team = inscrite(cible)
    membre(team, cible)
    membre(team, cible, creer_retenu(cas, cible.jeu))

    assert not montree(cible, team)

    membre(team, cible)

    assert montree(cible, team)


@pytest.mark.parametrize(
    "champs",
    [{"role": Passage.Role.MANAGER}, {"role": Passage.Role.ENTRAINEUR}, {"autre_jeu": True}],
    ids=["manager", "entraineur", "autre-jeu"],
)
def test_seuls_les_joueurs_du_jeu_comptent(champs: dict[str, Any]) -> None:
    cible = epreuve()
    team = inscrite(cible)
    membre(team, cible)
    if champs.pop("autre_jeu", False):
        champs = {"jeu": creer_jeu()}
    membre(team, cible, **champs)

    assert not montree(cible, team)


def test_les_membres_d_une_autre_team_ne_comptent_pas() -> None:
    cible = epreuve()
    team = inscrite(cible)
    membre(team, cible)
    membre(creer_team(), cible)

    assert not montree(cible, team)


def test_une_personne_revenue_compte_une_fois() -> None:
    cible = epreuve()
    team = inscrite(cible)
    joueur = membre(team, cible, sortie=date(2025, 3, 1))
    membre(team, cible, joueur, entree=date(2025, 3, 1))

    assert not montree(cible, team)


@pytest.mark.parametrize("titulaire", [True, False])
def test_les_alignes_n_entrent_pas_dans_le_calcul(titulaire: bool) -> None:
    cible = epreuve(remplacants=2)
    sans_membre, avec_membres = inscrite(cible), creer_team()
    aligner(cible.inscriptions.get(team=sans_membre), creer_joueur(), creer_joueur(), titulaire=titulaire)
    inscription = creer_inscription(cible, team=avec_membres)
    aligner(inscription, creer_joueur(mineur=True), creer_joueur(masque=True), titulaire=titulaire)
    membre(avec_membres, cible)
    membre(avec_membres, cible)

    assert (listee(cible, sans_membre), listee(cible, avec_membres)) == (False, True)


@pytest.mark.parametrize(
    ("entree", "sortie", "compte"),
    [
        (date(2025, 3, 1), None, True),
        (date(2025, 4, 1), None, False),
        (date(2025, 1, 1), date(2025, 2, 1), False),
        (date(2025, 1, 1), date(2025, 3, 1), True),
        (date(2025, 1, 1), date(2025, 9, 1), True),
    ],
    ids=["arrive-le-mois-meme", "arrive-apres", "parti-avant", "parti-le-mois-meme", "parti-apres"],
)
def test_la_composition_se_juge_au_mois_du_tournoi(entree: date, sortie: date | None, compte: bool) -> None:
    cible = epreuve()
    team = inscrite(cible)
    membre(team, cible)
    membre(team, cible, entree=entree, sortie=sortie)

    assert montree(cible, team) is compte


@pytest.mark.parametrize(
    ("depart", "compte"),
    [(None, True), ("ce_mois", True), ("mois_dernier", False)],
    ids=["present", "parti-ce-mois-ci", "parti-le-mois-dernier"],
)
def test_un_tournoi_a_venir_se_juge_aujourd_hui(depart: str | None, compte: bool) -> None:
    ce_mois = timezone.localdate().replace(day=1)
    mois = {None: None, "ce_mois": ce_mois, "mois_dernier": (ce_mois - timedelta(days=1)).replace(day=1)}
    cible = epreuve(debut=timezone.localdate() + timedelta(days=400))
    team = inscrite(cible)
    membre(team, cible)
    membre(team, cible, entree=date(2025, 1, 1), sortie=mois[depart])

    assert listee(cible, team) is compte


@pytest.mark.parametrize("champ", ["mineur", "masque"])
def test_un_membre_devenu_retenu_retire_la_team_d_un_tournoi_passe(champ: str) -> None:
    cible = epreuve()
    team = inscrite(cible)
    membre(team, cible)
    joueur = membre(team, cible)
    assert montree(cible, team)

    Joueur.objects.filter(pk=joueur.pk).update(**{champ: True})

    assert not montree(cible, team)


def test_le_depart_d_aujourd_hui_ne_retire_pas_la_team_d_un_tournoi_passe() -> None:
    cible = epreuve()
    team = inscrite(cible)
    membre(team, cible)
    membre(team, cible)

    Passage.objects.filter(team=team).update(sortie=timezone.localdate().replace(day=1))

    assert montree(cible, team)


def test_un_tournoi_a_plusieurs_jeux_se_juge_epreuve_par_epreuve() -> None:
    premiere = epreuve()
    seconde = premiere.tournoi.liaisons.create(jeu=creer_jeu(), ordre=2, participants="teams", titulaires=2)
    team = inscrite(premiere)
    creer_inscription(seconde, team=team)
    membre(team, premiere)
    membre(team, premiere)

    assert (listee(premiere, team), listee(seconde, team)) == (True, False)
    assert montree(premiere, team)
    assert [liaison.jeu for liaison in page_team(team, "").tournois[0].liaisons.all()] == [premiere.jeu, seconde.jeu]


def test_un_tournoi_jeunes_ne_montre_aucune_team() -> None:
    cible = epreuve(categorie="jeunes")
    team = inscrite(cible)
    membre(team, cible)
    membre(team, cible)

    assert not montree(cible, team)


def test_les_non_montrees_sortent_avant_le_total_et_les_pages() -> None:
    cible = epreuve(1)
    for numero in range(49):
        membre(inscrite(cible, nom=f"Montrée {numero:02}"), cible)
    cachees = [inscrite(cible, nom=f"Absente {numero}") for numero in range(3)]

    premiere, seconde = participants(cible, "1"), participants(cible, "2")

    assert (premiere.inscrits, premiere.non_affiches, premiere.total) == (52, 3, 49)
    assert (len(premiere.inscriptions), len(seconde.inscriptions)) == (48, 1)
    servies = [i.team_id for i in [*premiere.inscriptions, *seconde.inscriptions]]
    assert not {team.pk for team in cachees} & set(servies)


def test_le_nombre_de_requetes_ne_depend_pas_du_nombre_de_teams() -> None:
    """La règle est dans la requête : rien ne se relit team par team."""
    mesures = []
    for nombre in (1, 12):
        cible = epreuve(1)
        for _ in range(nombre):
            membre(inscrite(cible), cible)
        with CaptureQueriesContext(connection) as capture:
            assert len(participants(cible, "1").inscriptions) == nombre
        mesures.append(len(capture))

    assert mesures[0] == mesures[1]
