"""Lecture publique des joueurs. Les fonctions de page se lisent dans `selections.lecture.instantane()`."""

import re
import unicodedata
from collections.abc import Iterable
from dataclasses import dataclass

from django.contrib.postgres.lookups import Unaccent
from django.db.models import F, Prefetch, Q, QuerySet
from django.db.models.functions import Coalesce, Lower, Substr, Upper

from apps.federation.models import Departement
from apps.inscriptions.joues import Resume, resume_joueur
from apps.inscriptions.nombres import nombre_joues_joueur
from apps.jeux.models import Jeu
from apps.joueurs.liens import PREFIXE
from apps.joueurs.models import JeuDuJoueur, Joueur
from apps.joueurs.recherche import mots, page_bornee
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
    tournois: Resume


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
        tournois=resume_joueur(joueur),
    )


PAR_PAGE = 20
INITIALE = "^[A-Z]$"


@dataclass(frozen=True, kw_only=True)
class LigneLue:
    joueur: Joueur
    teams: list[Team]
    tournois: int


@dataclass(frozen=True, kw_only=True)
class Annuaire:
    base: int
    total: int
    page: int
    par_page: int
    joueurs: list[LigneLue]
    lettres: list[str]
    jeux: list[Jeu]
    departements: list[str]
    teams: list[Team]


def _teams_proposees() -> list[Team]:
    """Celles qui ont un membre actuel affichable."""
    membres = Passage.objects.filter(sortie=None, joueur__in=affichables())
    return list(Team.objects.filter(pk__in=membres.values("team")).order_by(Lower("nom"), "slug"))


def annuaire(*, q: str, jeu: str, departement: str, team: str, lettre: str, tri: str, sens: str, page: str) -> Annuaire:
    """Une page de l'annuaire. Toute lecture part des affichables ; une valeur inconnue est ignorée."""
    jeux = list(Jeu.objects.filter(actif=True).order_by("ordre", "nom", "pk"))
    teams = _teams_proposees()
    selection = affichables()
    for mot in mots(q):
        selection = selection.filter(
            Q(pseudo__unaccent__icontains=mot) | Q(prenom__unaccent__icontains=mot) | Q(nom__unaccent__icontains=mot)
        )
    jeu_choisi = next((actif for actif in jeux if actif.slug == jeu), None)
    if jeu_choisi is not None:
        selection = selection.filter(jeux__jeu=jeu_choisi)
    if departement in Departement.values:
        selection = selection.filter(departement=departement)
    team_choisie = next((proposee for proposee in teams if proposee.slug == team), None)
    if team_choisie is not None:
        # Une même ligne de passage doit être de cette team et sans sortie
        actuels = Passage.objects.filter(team=team_choisie, sortie=None)
        selection = selection.filter(pk__in=actuels.values("joueur"))

    selection = selection.annotate(initiale=Upper(Substr(Unaccent("pseudo"), 1, 1)))
    initiales = selection.values_list("initiale", flat=True).distinct()
    lettres = {initiale if re.match(INITIALE, initiale) else "#" for initiale in initiales}
    if lettre == "#":
        selection = selection.exclude(initiale__regex=INITIALE)
    elif re.fullmatch("[A-Z]", lettre):
        selection = selection.filter(initiale=lettre)

    total = selection.count()
    page_servie = page_bornee(page, total, PAR_PAGE)
    descendant = sens == "desc"
    noms: list[F | Lower] = [Lower(Unaccent("pseudo")), F("slug")]
    if tri == "tournois":
        nombre = F("nombre_tournois")
        # À égalité, le pseudo reste croissant dans les deux sens
        ordre = [nombre.desc() if descendant else nombre.asc(), *(critere.asc() for critere in noms)]
    else:
        ordre = [critere.desc() if descendant else critere.asc() for critere in noms]
    actuels = Passage.objects.filter(sortie=None).select_related("team")
    debut = (page_servie - 1) * PAR_PAGE
    joueurs = (
        selection.annotate(nombre_tournois=Coalesce(nombre_joues_joueur(), 0))
        .order_by(*ordre)
        .select_related("image")
        .prefetch_related(jeux_prefetches(), Prefetch("passages", queryset=actuels, to_attr="actuels"))
    )[debut : debut + PAR_PAGE]
    return Annuaire(
        base=affichables().count(),
        total=total,
        page=page_servie,
        par_page=PAR_PAGE,
        joueurs=[
            LigneLue(joueur=j, teams=teams_actuelles(j.__dict__["actuels"]), tournois=j.__dict__["nombre_tournois"])
            for j in joueurs
        ],
        # « # » en dernier
        lettres=sorted(lettres, key=lambda initiale: (initiale == "#", initiale)),
        jeux=jeux,
        departements=list(Departement.values),
        teams=teams,
    )
