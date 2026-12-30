"""Les tournois joués d'un joueur et d'une team, pour leur fiche et leur page. À lire dans un instantané.

Définition des tournois comptés : voir `nombres`. N'importe ni les lectures ni les sérialiseurs des joueurs, des teams
et des jeux, qui lisent ce module.
"""

from dataclasses import dataclass

from django.db.models import QuerySet

from apps.inscriptions.nombres import joues_par_joueur, joues_par_team
from apps.joueurs.models import Joueur
from apps.joueurs.recherche import page_bornee
from apps.teams.models import Team
from apps.tournois.models import Tournoi

DERNIERS = 10
PAR_PAGE = 20


@dataclass(frozen=True, kw_only=True)
class Resume:
    nombre: int
    # Avec leurs liaisons et leurs jeux
    derniers: list[Tournoi]


@dataclass(frozen=True, kw_only=True)
class PageJouee:
    total: int
    page: int
    par_page: int
    tournois: list[Tournoi]


def _recents(tournois: QuerySet[Tournoi]) -> QuerySet[Tournoi]:
    return tournois.order_by("-debut", "-fin", "-pk").prefetch_related("liaisons__jeu")


def _resume(tournois: QuerySet[Tournoi]) -> Resume:
    return Resume(nombre=tournois.count(), derniers=list(_recents(tournois)[:DERNIERS]))


def _page(tournois: QuerySet[Tournoi], page: str) -> PageJouee:
    total = tournois.count()
    servie = page_bornee(page, total, PAR_PAGE)
    debut = (servie - 1) * PAR_PAGE
    montres = list(_recents(tournois)[debut : debut + PAR_PAGE])
    return PageJouee(total=total, page=servie, par_page=PAR_PAGE, tournois=montres)


def resume_joueur(joueur: Joueur) -> Resume:
    return _resume(joues_par_joueur(joueur))


def resume_team(team: Team) -> Resume:
    return _resume(joues_par_team(team))


def page_joueur(joueur: Joueur, page: str) -> PageJouee:
    return _page(joues_par_joueur(joueur), page)


def page_team(team: Team, page: str) -> PageJouee:
    return _page(joues_par_team(team), page)
