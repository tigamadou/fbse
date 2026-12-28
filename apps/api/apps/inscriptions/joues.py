"""Les tournois joués d'un joueur et d'une team, pour leur fiche et leur page. À lire dans un instantané.

Définition des tournois comptés : voir `nombres`. N'importe ni les lectures ni les sérialiseurs des joueurs, des teams
et des jeux, qui lisent ce module.
"""

from collections.abc import Callable
from dataclasses import dataclass

from django.db.models import QuerySet

from apps.inscriptions.models import Aligne
from apps.inscriptions.nombres import COMPTEES, joues_par_joueur, joues_par_team
from apps.joueurs.models import Joueur
from apps.joueurs.recherche import page_bornee
from apps.teams.models import Team
from apps.tournois.models import Tournoi

DERNIERS = 10
PAR_PAGE = 20


@dataclass(frozen=True, kw_only=True)
class Joue:
    # Avec ses liaisons et leurs jeux
    tournoi: Tournoi
    # Celle qui aligne le joueur ; None s'il n'a joué que seul, et toujours pour une team
    team: Team | None


@dataclass(frozen=True, kw_only=True)
class Resume:
    nombre: int
    derniers: list[Joue]


@dataclass(frozen=True, kw_only=True)
class PageJouee:
    total: int
    page: int
    par_page: int
    tournois: list[Joue]


# Des tournois d'une page, leurs lignes
Lignes = Callable[[list[Tournoi]], list[Joue]]


def _recents(tournois: QuerySet[Tournoi]) -> QuerySet[Tournoi]:
    return tournois.order_by("-debut", "-fin", "-pk").prefetch_related("liaisons__jeu")


def _du_joueur(joueur: Joueur) -> Lignes:
    def lignes(tournois: list[Tournoi]) -> list[Joue]:
        alignes = Aligne.objects.filter(
            joueur=joueur,
            inscription__etat__in=COMPTEES,
            inscription__epreuve__tournoi__in=tournois,
        ).select_related("inscription__epreuve", "inscription__team")
        teams: dict[int, Team | None] = {}
        # Plusieurs teams, une par jeu : celle de la première épreuve
        for aligne in alignes.order_by("inscription__epreuve__ordre"):
            teams.setdefault(aligne.inscription.epreuve.tournoi_id, aligne.inscription.team)
        return [Joue(tournoi=tournoi, team=teams.get(tournoi.pk)) for tournoi in tournois]

    return lignes


def _de_la_team(tournois: list[Tournoi]) -> list[Joue]:
    # Aucune lecture des alignés : la page d'une team ne dit rien de sa composition
    return [Joue(tournoi=tournoi, team=None) for tournoi in tournois]


def _resume(tournois: QuerySet[Tournoi], lignes: Lignes) -> Resume:
    return Resume(nombre=tournois.count(), derniers=lignes(list(_recents(tournois)[:DERNIERS])))


def _page(tournois: QuerySet[Tournoi], lignes: Lignes, page: str) -> PageJouee:
    total = tournois.count()
    servie = page_bornee(page, total, PAR_PAGE)
    debut = (servie - 1) * PAR_PAGE
    montres = list(_recents(tournois)[debut : debut + PAR_PAGE])
    return PageJouee(total=total, page=servie, par_page=PAR_PAGE, tournois=lignes(montres))


def resume_joueur(joueur: Joueur) -> Resume:
    return _resume(joues_par_joueur(joueur), _du_joueur(joueur))


def resume_team(team: Team) -> Resume:
    return _resume(joues_par_team(team), _de_la_team)


def page_joueur(joueur: Joueur, page: str) -> PageJouee:
    return _page(joues_par_joueur(joueur), _du_joueur(joueur), page)


def page_team(team: Team, page: str) -> PageJouee:
    return _page(joues_par_team(team), _de_la_team, page)
