"""Lecture publique des teams. Les fonctions de page se lisent dans `selections.lecture.instantane()`."""

from dataclasses import dataclass
from datetime import date
from itertools import groupby

from django.db.models import Count, Prefetch, Q

from apps.joueurs.lecture import cle_de_tri, code_court, passages_ordonnes
from apps.joueurs.models import Joueur
from apps.selections.mineurs import RegleMineurs
from apps.teams.liens import PREFIXE
from apps.teams.models import JeuDeLaTeam, Passage, Team

RANGS = {role: rang for rang, role in enumerate(Passage.Role.values)}


def membres_actuels() -> Count:
    """Personnes ayant au moins un passage actuel, non affichées comprises."""
    return Count("passages__joueur", filter=Q(passages__sortie__isnull=True), distinct=True)


def jeux_prefetches() -> Prefetch[str]:
    return Prefetch("jeux", queryset=JeuDeLaTeam.objects.select_related("jeu"))


@dataclass(frozen=True, kw_only=True)
class Membre:
    joueur: Joueur
    roles: list[Passage]
    depuis: date


@dataclass(frozen=True, kw_only=True)
class FicheLue:
    team: Team
    membres: int
    non_affiches: int
    effectif: list[Membre]
    passages: list[Passage]
    absents_historique: int
    code_court: str


def _effectif(actuels: list[Passage]) -> list[Membre]:
    """Une entrée par personne : les joueurs d'abord, puis par ancienneté."""
    par_personne = sorted(actuels, key=lambda p: (p.joueur_id, RANGS[p.role], p.entree, p.pk))
    membres = []
    for _, groupe in groupby(par_personne, key=lambda p: p.joueur_id):
        roles = list(groupe)
        membres.append(Membre(joueur=roles[0].joueur, roles=roles, depuis=min(p.entree for p in roles)))

    def ordre(membre: Membre) -> tuple[bool, date, str, str]:
        joue = any(p.role == Passage.Role.JOUEUR for p in membre.roles)
        return (not joue, membre.depuis, cle_de_tri(membre.joueur.pseudo), membre.joueur.slug)

    return sorted(membres, key=ordre)


def lire_fiche(slug: str) -> FicheLue | None:
    """La page d'une team ; les personnes retenues n'y sont que des nombres."""
    teams = Team.objects.select_related("logo", "association").prefetch_related(jeux_prefetches())
    team = teams.filter(slug=slug).first()
    if team is None:
        return None
    passages = list(passages_ordonnes().filter(team=team).select_related("joueur__image", "jeu"))
    regle = RegleMineurs.charger()
    affiches = [p for p in passages if not regle.est_retenu(p.joueur)]
    retenus = {p.joueur_id for p in passages if regle.est_retenu(p.joueur)}
    membres = {p.joueur_id for p in passages if p.sortie is None}
    return FicheLue(
        team=team,
        membres=len(membres),
        non_affiches=len(membres & retenus),
        effectif=_effectif([p for p in affiches if p.sortie is None]),
        passages=affiches,
        absents_historique=len(retenus),
        code_court=code_court(PREFIXE, team.pk),
    )
