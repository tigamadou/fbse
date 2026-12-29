"""Les tournois joués d'un joueur et d'une team : contenu, ordre, pages et nombre de requêtes."""

from collections.abc import Callable
from datetime import date, timedelta
from typing import Any

import pytest
from django.db import connection
from django.test.utils import CaptureQueriesContext

from apps.inscriptions.joues import (
    DERNIERS,
    PAR_PAGE,
    Joue,
    page_joueur,
    page_team,
    resume_joueur,
    resume_team,
)
from apps.inscriptions.models import Inscription
from apps.inscriptions.nombres import nombre_joues_joueur, nombre_joues_team
from apps.inscriptions.tests.fabriques import aligner, creer_inscription
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.models import Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.teams.models import Team
from apps.teams.tests.fabriques import creer_passage, creer_team
from apps.tournois.models import Tournoi, TournoiJeu
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db

Statut = Tournoi.Statut


def tournoi(epreuves: int = 1, **champs: Any) -> list[TournoiJeu]:
    """Les épreuves d'un tournoi terminé, dans l'ordre saisi."""
    cree = creer_tournoi(jeux=[creer_jeu() for _ in range(epreuves)], **({"statut": Statut.TERMINE} | champs))
    return list(cree.liaisons.order_by("ordre"))


def seul(epreuve: TournoiJeu, joueur: Joueur, **champs: object) -> None:
    creer_inscription(epreuve, joueur=joueur, **champs)


def avec(epreuve: TournoiJeu, team: Team, *joueurs: Joueur, titulaire: bool = True, **champs: object) -> None:
    TournoiJeu.objects.filter(pk=epreuve.pk).update(participants=TournoiJeu.Participants.TEAMS, titulaires=1)
    epreuve.refresh_from_db()
    aligner(creer_inscription(epreuve, team=team, **champs), *joueurs, titulaire=titulaire)


def lignes(joues: list[Joue]) -> list[tuple[str, str | None]]:
    return [(joue.tournoi.slug, None if joue.team is None else joue.team.slug) for joue in joues]


def nombres(joueur: Joueur | None = None, team: Team | None = None) -> int:
    if joueur is not None:
        return int(Joueur.objects.annotate(n=nombre_joues_joueur()).values_list("n", flat=True).get(pk=joueur.pk))
    assert team is not None
    return int(Team.objects.annotate(n=nombre_joues_team()).values_list("n", flat=True).get(pk=team.pk))


def test_un_joueur_inscrit_seul_n_a_pas_de_team() -> None:
    joueur = creer_joueur()
    seul(tournoi(slug="coupe")[0], joueur)

    resume = resume_joueur(joueur)

    assert (resume.nombre, lignes(resume.derniers)) == (1, [("coupe", None)])


@pytest.mark.parametrize("titulaire", [True, False])
def test_un_joueur_aligne_est_cite_avec_sa_team(titulaire: bool) -> None:
    joueur = creer_joueur()
    avec(tournoi(slug="coupe")[0], creer_team(slug="titans"), joueur, titulaire=titulaire)

    assert lignes(resume_joueur(joueur).derniers) == [("coupe", "titans")]


def test_seul_puis_aligne_la_team_est_citee_et_le_tournoi_compte_une_fois() -> None:
    joueur = creer_joueur()
    premiere, seconde = tournoi(2, slug="coupe")
    seul(premiere, joueur)
    avec(seconde, creer_team(slug="titans"), joueur)

    resume = resume_joueur(joueur)

    assert (resume.nombre, lignes(resume.derniers), nombres(joueur)) == (1, [("coupe", "titans")], 1)


def test_aligne_par_deux_teams_la_premiere_epreuve_decide() -> None:
    joueur = creer_joueur()
    premiere, seconde = tournoi(2, slug="coupe")
    # Saisies dans l'autre sens : c'est l'ordre des épreuves qui compte
    avec(seconde, creer_team(slug="b"), joueur)
    avec(premiere, creer_team(slug="a"), joueur)

    resume = resume_joueur(joueur)

    assert (resume.nombre, lignes(resume.derniers), nombres(joueur)) == (1, [("coupe", "a")], 1)


def test_une_team_inscrite_a_deux_epreuves_compte_le_tournoi_une_fois() -> None:
    team = creer_team()
    for epreuve in tournoi(2, slug="coupe"):
        avec(epreuve, team, creer_joueur())

    resume = resume_team(team)

    assert (resume.nombre, lignes(resume.derniers), nombres(team=team)) == (1, [("coupe", None)], 1)


def citees(joueur: Joueur) -> tuple[list[tuple[str, str | None]], list[tuple[str, str | None]]]:
    """Les lignes du bloc de la fiche et celles de la page."""
    return lignes(resume_joueur(joueur).derniers), lignes(page_joueur(joueur, "").tournois)


def test_une_inscription_retiree_ne_fait_pas_citer_sa_team() -> None:
    joueur, mineur = creer_joueur(), creer_joueur(mineur=True)
    premiere, seconde = tournoi(2, slug="coupe")
    avec(premiere, creer_team(slug="titans"), joueur, mineur, creer_joueur(), etat="retiree")
    seul(seconde, joueur)

    assert citees(joueur) == ([("coupe", None)], [("coupe", None)])


def test_la_team_de_l_inscription_retiree_cede_a_celle_de_l_inscription_comptee() -> None:
    joueur, mineur = creer_joueur(), creer_joueur(mineur=True)
    premiere, seconde = tournoi(2, slug="coupe")
    avec(premiere, creer_team(slug="a"), joueur, mineur, etat="retiree")
    avec(seconde, creer_team(slug="b"), joueur, mineur)

    assert citees(joueur) == ([("coupe", "b")], [("coupe", "b")])


def test_la_team_qui_aligne_d_autres_joueurs_n_est_pas_citee() -> None:
    joueur = creer_joueur()
    premiere, seconde = tournoi(2, slug="coupe")
    avec(premiere, creer_team(slug="titans"), creer_joueur(), creer_joueur(mineur=True))
    seul(seconde, joueur)

    assert citees(joueur) == ([("coupe", None)], [("coupe", None)])


@pytest.mark.parametrize(
    ("champs", "etat"),
    [
        ({"statut": Statut.BROUILLON}, "inscrite"),
        ({"statut": Statut.A_VENIR}, "inscrite"),
        ({"statut": Statut.INSCRIPTIONS_OUVERTES}, "inscrite"),
        ({"statut": Statut.ANNULE}, "inscrite"),
        ({"statut": Statut.TERMINE}, "retiree"),
        ({"categorie": Tournoi.Categorie.JEUNES}, "inscrite"),
    ],
    ids=["brouillon", "a-venir", "ouvertes", "annule", "retiree", "jeunes"],
)
def test_ne_comptent_ni_dans_les_listes_ni_dans_les_nombres(champs: dict[str, Any], etat: str) -> None:
    # La fabrique le déclare majeur : la catégorie Jeunes suffit à l'écarter
    joueur, team = creer_joueur(), creer_team()
    premiere, seconde = tournoi(2, **champs)
    seul(premiere, joueur, etat=etat)
    avec(seconde, team, joueur, etat=etat)

    for resume in (resume_joueur(joueur), resume_team(team)):
        assert (resume.nombre, resume.derniers) == (0, [])
    for page in (page_joueur(joueur, ""), page_team(team, "")):
        assert (page.total, page.page, page.tournois) == (0, 1, [])
    assert (nombres(joueur), nombres(team=team)) == (0, 0)


@pytest.mark.parametrize("statut", [Statut.EN_COURS, Statut.TERMINE])
def test_une_presence_pointee_compte(statut: str) -> None:
    joueur = creer_joueur()
    seul(tournoi(statut=statut)[0], joueur, etat=Inscription.Etat.PRESENTE)

    assert resume_joueur(joueur).nombre == 1


def test_un_joueur_parti_reste_cite_avec_sa_team() -> None:
    joueur, team = creer_joueur(), creer_team(slug="titans")
    avec(tournoi(slug="coupe", debut=date(2025, 3, 1), fin=date(2025, 3, 2))[0], team, joueur)
    creer_passage(team, joueur, entree=date(2025, 1, 1), sortie=date(2025, 4, 1))

    assert lignes(resume_joueur(joueur).derniers) == [("coupe", "titans")]


def test_les_plus_recents_d_abord_puis_la_fin_puis_la_saisie() -> None:
    joueur = creer_joueur()
    jour = date(2026, 3, 1)
    for slug, debut, duree in [("vieux", -30, 0), ("long", 0, 3), ("court-a", 0, 1), ("court-b", 0, 1)]:
        debut_ = jour + timedelta(days=debut)
        seul(tournoi(slug=slug, debut=debut_, fin=debut_ + timedelta(days=duree))[0], joueur)

    assert [j.tournoi.slug for j in resume_joueur(joueur).derniers] == ["long", "court-b", "court-a", "vieux"]


def inscrire(nombre: int) -> tuple[Joueur, Team]:
    """`nombre` tournois joués par le joueur, aligné par la team."""
    joueur, team = creer_joueur(), creer_team()
    for _ in range(nombre):
        premiere, seconde = tournoi(2)
        avec(premiere, team, joueur)
        seul(seconde, joueur)
    return joueur, team


@pytest.mark.parametrize("nombre", [0, DERNIERS, DERNIERS + 1])
def test_le_bloc_garde_les_dix_derniers(nombre: int) -> None:
    joueur, team = inscrire(nombre)

    for resume in (resume_joueur(joueur), resume_team(team)):
        # Aux mêmes dates, le plus ancien est le premier saisi : à onze, il sort du bloc
        saisis = sorted(Tournoi.objects.values_list("pk", flat=True), reverse=True)
        assert resume.nombre == nombre
        assert [joue.tournoi.pk for joue in resume.derniers] == saisis[:DERNIERS]


@pytest.mark.parametrize(
    ("demandee", "servie", "montres"),
    [("", 1, PAR_PAGE), ("0", 1, PAR_PAGE), ("x", 1, PAR_PAGE), ("2", 2, 1), ("99", 2, 1)],
)
def test_les_pages_sont_bornees(demandee: str, servie: int, montres: int) -> None:
    joueur, team = inscrire(PAR_PAGE + 1)

    for page in (page_joueur(joueur, demandee), page_team(team, demandee)):
        assert (page.total, page.page, page.par_page, len(page.tournois)) == (21, servie, 20, montres)


def test_les_deux_pages_couvrent_tout_sans_doublon() -> None:
    # Tous aux mêmes dates : seule la saisie les départage
    joueur, _ = inscrire(PAR_PAGE + 1)

    servis = [j.tournoi.pk for page in ("1", "2") for j in page_joueur(joueur, page).tournois]

    assert servis == sorted(Tournoi.objects.values_list("pk", flat=True), reverse=True)


def requetes(lecture: Callable[[], object]) -> list[str]:
    with CaptureQueriesContext(connection) as capture:
        lecture()
    return [requete["sql"] for requete in capture.captured_queries]


def lire_tout(joueur: Joueur, team: Team) -> list[Callable[[], object]]:
    """Les jeux et la team de chaque ligne sont lus, comme le fera un sérialiseur."""

    def parcourir(joues: list[Joue]) -> None:
        for joue in joues:
            assert [liaison.jeu.nom for liaison in joue.tournoi.liaisons.all()]
            assert joue.team is None or joue.team.nom

    return [
        lambda: parcourir(resume_joueur(joueur).derniers),
        lambda: parcourir(resume_team(team).derniers),
        lambda: parcourir(page_joueur(joueur, "").tournois),
        lambda: parcourir(page_team(team, "").tournois),
    ]


def test_le_nombre_de_requetes_ne_depend_pas_du_volume() -> None:
    mesures = [[len(requetes(lecture)) for lecture in lire_tout(*inscrire(nombre))] for nombre in (1, 12)]

    assert mesures[0] == mesures[1]


def test_une_team_ne_lit_jamais_les_alignes() -> None:
    _, team = inscrire(2)

    for lecture in (lambda: resume_team(team), lambda: page_team(team, "")):
        assert not [sql for sql in requetes(lecture) if "inscriptions_aligne" in sql]
