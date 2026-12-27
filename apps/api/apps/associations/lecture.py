"""Lecture publique des associations. Les fonctions de page se lisent dans `selections.lecture.instantane()`."""

from dataclasses import dataclass

from django.contrib.postgres.lookups import Unaccent
from django.db.models import Count, Q, QuerySet
from django.db.models.functions import Lower

from apps.associations.models import Association
from apps.federation.models import Departement
from apps.jeux.models import Jeu
from apps.joueurs.lecture import cle_de_tri
from apps.joueurs.recherche import mots, page_bornee
from apps.teams.lecture import jeux_prefetches, membres_actuels
from apps.teams.models import Team

PAR_PAGE = 12


@dataclass(frozen=True, kw_only=True)
class LigneLue:
    association: Association
    teams: int


@dataclass(frozen=True, kw_only=True)
class Annuaire:
    base: int
    total: int
    page: int
    par_page: int
    departements: int
    associations: list[LigneLue]
    filtre_departements: list[str]
    filtre_villes: list[str]
    filtre_jeux: list[Jeu]


@dataclass(frozen=True, kw_only=True)
class TeamLue:
    team: Team
    membres: int


@dataclass(frozen=True, kw_only=True)
class FicheLue:
    association: Association
    teams: list[TeamLue]


def publiees() -> QuerySet[Association]:
    """Les seules associations qu'une page publique montre ou compte."""
    return Association.objects.filter(publiee=True)


def lire_annuaire(*, q: str, departement: str, ville: str, jeu: str, page: str) -> Annuaire:
    """Une page de l'annuaire. Les choix des filtres sont ceux de toute la base ; une valeur inconnue est ignorée."""
    jeux = list(Jeu.objects.filter(actif=True).order_by("ordre", "nom", "pk"))
    presentes = set(publiees().values_list("ville", flat=True))

    selection = publiees()
    for mot in mots(q):
        selection = selection.filter(Q(nom__unaccent__icontains=mot) | Q(sigle__unaccent__icontains=mot))
    if departement in Departement.values:
        selection = selection.filter(departement=departement)
    if ville in presentes:
        selection = selection.filter(ville=ville)
    jeu_choisi = next((actif for actif in jeux if actif.slug == jeu), None)
    if jeu_choisi is not None:
        # En sous-requête : une jointure fausserait le nombre de teams
        clubs = Team.objects.filter(jeux__jeu=jeu_choisi, association__isnull=False).values("association_id")
        selection = selection.filter(pk__in=clubs)

    total = selection.count()
    page_servie = page_bornee(page, total, PAR_PAGE)
    debut = (page_servie - 1) * PAR_PAGE
    associations = (
        selection.annotate(nombre_teams=Count("teams"))
        .order_by(Lower(Unaccent("nom")), "slug")
        .select_related("image")
    )[debut : debut + PAR_PAGE]
    return Annuaire(
        base=publiees().count(),
        total=total,
        page=page_servie,
        par_page=PAR_PAGE,
        # Sans le tri par défaut, qui entrerait dans le « distinct »
        departements=publiees().order_by().values("departement").distinct().count(),
        associations=[LigneLue(association=a, teams=a.__dict__["nombre_teams"]) for a in associations],
        filtre_departements=list(Departement.values),
        filtre_villes=sorted(presentes, key=lambda nom: (cle_de_tri(nom), nom)),
        filtre_jeux=jeux,
    )


def lire_fiche(slug: str) -> FicheLue | None:
    """La page d'une association ; `None` si elle est absente ou non publiée. Aucun joueur n'est chargé."""
    association = publiees().select_related("image").filter(slug=slug).first()
    if association is None:
        return None
    teams = (
        Team.objects.filter(association=association)
        .annotate(nombre_membres=membres_actuels())
        .order_by(Lower(Unaccent("nom")), "slug")
        .select_related("logo")
        .prefetch_related(jeux_prefetches())
    )
    return FicheLue(
        association=association,
        teams=[TeamLue(team=team, membres=team.__dict__["nombre_membres"]) for team in teams],
    )
