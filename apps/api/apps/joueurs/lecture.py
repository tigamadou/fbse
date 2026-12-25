"""Lecture publique des joueurs. Les fonctions de page se lisent dans `selections.lecture.instantane()`."""

import unicodedata
from collections.abc import Iterable
from dataclasses import dataclass

from django.db.models import F, Prefetch, QuerySet

from apps.joueurs.liens import PREFIXE
from apps.joueurs.models import JeuDuJoueur, Joueur
from apps.liens.models import Lien
from apps.selections.mineurs import RegleMineurs
from apps.teams.models import Passage, Team


def affichables() -> QuerySet[Joueur]:
    """Joueurs publiables ; employé par toute lecture publique."""
    # Sous-requête : la règle est jugée par la même instruction SQL que la lecture
    return Joueur.objects.exclude(pk__in=RegleMineurs.retenus().values("pk"))


def cle_de_tri(texte: str) -> str:
    """Sans accent ni casse, pour un tri fait en mémoire."""
    return "".join(c for c in unicodedata.normalize("NFKD", texte) if not unicodedata.combining(c)).casefold()


def jeux_prefetches() -> Prefetch[str]:
    return Prefetch("jeux", queryset=JeuDuJoueur.objects.select_related("jeu"))


def passages_ordonnes() -> QuerySet[Passage]:
    """Actuels d'abord, puis du plus récent au plus ancien."""
    return Passage.objects.order_by(F("sortie").desc(nulls_first=True), "-entree", "pk")


def teams_actuelles(passages: Iterable[Passage]) -> list[Team]:
    """Teams des passages actuels, une fois chacune, l'entrée la plus récente d'abord."""
    entrees: dict[Team, int] = {}
    for passage in passages:
        if passage.sortie is None:
            entrees[passage.team] = max(entrees.get(passage.team, 0), passage.entree.toordinal())
    return sorted(entrees, key=lambda team: (-entrees[team], cle_de_tri(team.nom), team.slug))


def code_court(prefixe: str, cible: int) -> str:
    """Code du lien court montré par le site : le plus récent ; vide s'il n'y en a aucun."""
    liens = Lien.objects.filter(prefixe=prefixe, cible=str(cible)).order_by("-cree_le", "-pk")
    return liens.values_list("code", flat=True).first() or ""


@dataclass(frozen=True, kw_only=True)
class FicheLue:
    joueur: Joueur
    teams: list[Team]
    passages: list[Passage]
    code_court: str


def lire_fiche(slug: str) -> FicheLue | None:
    """Le profil d'un joueur affichable ; None s'il ne l'est pas comme s'il n'existe pas."""
    joueur = affichables().filter(slug=slug).select_related("image").prefetch_related(jeux_prefetches()).first()
    if joueur is None:
        return None
    passages = list(passages_ordonnes().filter(joueur=joueur).select_related("team", "jeu"))
    return FicheLue(
        joueur=joueur,
        teams=teams_actuelles(passages),
        passages=passages,
        code_court=code_court(PREFIXE, joueur.pk),
    )
