"""Lecture publique des teams. Les fonctions de page se lisent dans `selections.lecture.instantane()`."""

from dataclasses import dataclass
from datetime import date
from itertools import groupby

from django.contrib.postgres.lookups import Unaccent
from django.db.models import Count, F, Prefetch, Q
from django.db.models.functions import Coalesce, Lower

from apps.associations.models import Association
from apps.federation.models import Departement
from apps.inscriptions.joues import Resume, resume_team
from apps.inscriptions.nombres import nombre_joues_team
from apps.jeux.models import Jeu
from apps.joueurs.lecture import cle_de_tri, code_court, passages_ordonnes
from apps.joueurs.models import Joueur
from apps.joueurs.recherche import mots, page_bornee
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
    # None : sans association, ou association non publiée
    club: Association | None
    membres: int
    non_affiches: int
    effectif: list[Membre]
    passages: list[Passage]
    absents_historique: int
    code_court: str
    tournois: Resume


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
        club=team.association if team.association and team.association.publiee else None,
        membres=len(membres),
        non_affiches=len(membres & retenus),
        effectif=_effectif([p for p in affiches if p.sortie is None]),
        passages=affiches,
        absents_historique=len(retenus),
        code_court=code_court(PREFIXE, team.pk),
        tournois=resume_team(team),
    )


PAR_PAGE = 12
# Filtre « club » : une association non publiée n'est plus affiliée
CLUBS = {
    "affilie": Q(association__publiee=True),
    "non-affilie": Q(association=None) | Q(association__publiee=False),
}


@dataclass(frozen=True, kw_only=True)
class LigneLue:
    team: Team
    membres: int
    tournois: int


@dataclass(frozen=True, kw_only=True)
class Annuaire:
    base: int
    total: int
    page: int
    par_page: int
    teams: list[LigneLue]
    jeux: list[Jeu]
    villes: list[str]
    departements: list[str]


def annuaire(*, q: str, jeu: str, ville: str, departement: str, club: str, tri: str, sens: str, page: str) -> Annuaire:
    """Une page de l'annuaire. Les choix des filtres sont ceux de toute la base ; une valeur inconnue est ignorée."""
    jeux = list(Jeu.objects.filter(actif=True).order_by("ordre", "nom", "pk"))
    presentes = set(Team.objects.values_list("ville", flat=True))
    villes = sorted(presentes, key=lambda nom: (cle_de_tri(nom), nom))

    selection = Team.objects.all()
    for mot in mots(q):
        selection = selection.filter(Q(nom__unaccent__icontains=mot) | Q(tag__unaccent__icontains=mot))
    jeu_choisi = next((actif for actif in jeux if actif.slug == jeu), None)
    if jeu_choisi is not None:
        selection = selection.filter(jeux__jeu=jeu_choisi)
    if ville in presentes:
        selection = selection.filter(ville=ville)
    if departement in Departement.values:
        selection = selection.filter(departement=departement)
    if club in CLUBS:
        selection = selection.filter(CLUBS[club])

    total = selection.count()
    page_servie = page_bornee(page, total, PAR_PAGE)
    descendant = sens == "desc"
    nom = Lower(Unaccent("nom"))
    if tri == "tournois":
        nombre = F("nombre_tournois")
        # À égalité, le nom reste croissant dans les deux sens
        ordre = [nombre.desc() if descendant else nombre.asc(), nom.asc(), F("slug").asc()]
    elif tri == "anciennete":
        creation = F("creation")
        premier = creation.desc(nulls_last=True) if descendant else creation.asc(nulls_last=True)
        ordre = [premier, nom.asc(), F("slug").asc()]
    else:
        ordre = [critere.desc() if descendant else critere.asc() for critere in (nom, F("slug"))]
    debut = (page_servie - 1) * PAR_PAGE
    teams = (
        selection.annotate(nombre_membres=membres_actuels(), nombre_tournois=Coalesce(nombre_joues_team(), 0))
        .order_by(*ordre)
        .select_related("logo")
        .prefetch_related(jeux_prefetches())
    )[debut : debut + PAR_PAGE]
    return Annuaire(
        base=Team.objects.count(),
        total=total,
        page=page_servie,
        par_page=PAR_PAGE,
        teams=[
            LigneLue(team=t, membres=t.__dict__["nombre_membres"], tournois=t.__dict__["nombre_tournois"])
            for t in teams
        ],
        jeux=jeux,
        villes=villes,
        departements=list(Departement.values),
    )
