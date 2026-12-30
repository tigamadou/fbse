"""Les nombres tirés des inscriptions. N'importe que les modèles et la lecture des tournois : sans cycle.

Aucun ne lit les alignés : la composition d'une team inscrite n'est pas publiée. Seuls ses tournois en son nom
comptent pour un joueur ; pour une team, seuls ceux d'une épreuve où `teams_montrees` la garde.
"""

from typing import TYPE_CHECKING, Any

from django.db.models import Count, DateField, F, IntegerField, OuterRef, Q, QuerySet, Subquery, Value
from django.db.models.functions import Least, TruncMonth
from django.utils import timezone

from apps.inscriptions.models import Inscription
from apps.selections.mineurs import RegleMineurs
from apps.teams.models import Passage
from apps.tournois.lecture import ORGANISES
from apps.tournois.models import Tournoi, TournoiJeu

if TYPE_CHECKING:
    # Pour les types seulement : « joueurs » et « teams » peuvent lire ce module sans cycle
    from apps.joueurs.models import Joueur
    from apps.teams.models import Team

# Les états qui prennent une place et se comptent
COMPTEES: tuple[str, ...] = (Inscription.Etat.INSCRITE.value, Inscription.Etat.PRESENTE.value)


class _Nombre(Subquery):
    """Le nombre de lignes de la sous-requête : 0, jamais NULL."""

    template = "(SELECT COUNT(*) FROM (%(subquery)s) AS comptees)"
    output_field = IntegerField()


def inscrits() -> Count:
    """Les inscrits de tous les jeux d'un tournoi, pour « annotate() »."""
    comptees = Q(liaisons__inscriptions__etat__in=COMPTEES)
    return Count("liaisons__inscriptions", filter=comptees, distinct=True)


def inscrits_par_epreuve(tournoi: Tournoi) -> dict[int, int]:
    """Par clé d'épreuve, zéro compris."""
    nombre = Count("inscriptions", filter=Q(inscriptions__etat__in=COMPTEES))
    return dict(TournoiJeu.objects.filter(tournoi=tournoi).annotate(nombre=nombre).values_list("pk", "nombre"))


def teams_montrees(lignes: QuerySet[Inscription]) -> QuerySet[Inscription]:
    """Les inscriptions des teams qu'une épreuve montre : à la date de référence (le début du tournoi, ou aujourd'hui
    s'il est à venir), au moins autant de joueurs affichables de son jeu que de titulaires. Les alignés n'y entrent pas.
    """
    aujourdhui = Value(timezone.localdate(), output_field=DateField())
    reference = Least(OuterRef("epreuve__tournoi__debut"), aujourdhui, output_field=DateField())
    # Les passages sont au mois : entrée au plus tard à la référence, sortie pas avant son mois
    joueurs = (
        Passage.objects.filter(
            Q(sortie=None) | Q(sortie__gte=TruncMonth(reference, output_field=DateField())),
            team=OuterRef("team"),
            role=Passage.Role.JOUEUR,
            jeu=OuterRef("epreuve__jeu"),
            entree__lte=reference,
        )
        .exclude(joueur__in=RegleMineurs.retenus().values("pk"))
        .values("team")
        .annotate(nombre=Count("joueur", distinct=True))
        .values("nombre")
    )
    return lignes.alias(joueurs_montrables=Subquery(joueurs)).filter(joueurs_montrables__gte=F("epreuve__titulaires"))


def _joues(lignes: QuerySet[Inscription]) -> QuerySet[Tournoi]:
    """En cours ou terminés, hors Jeunes. La sous-requête ne répète pas un tournoi à plusieurs jeux."""
    comptees = lignes.filter(etat__in=COMPTEES)
    joues = Tournoi.objects.filter(pk__in=comptees.values("epreuve__tournoi"), statut__in=ORGANISES)
    return joues.exclude(categorie=Tournoi.Categorie.JEUNES)


def _de_la_team(team: Any) -> QuerySet[Tournoi]:
    return _joues(teams_montrees(Inscription.objects.filter(team=team)))


def joues_par_joueur(joueur: Joueur) -> QuerySet[Tournoi]:
    return _joues(Inscription.objects.filter(joueur=joueur))


def joues_par_team(team: Team) -> QuerySet[Tournoi]:
    return _de_la_team(team)


def nombre_joues_joueur() -> Subquery:
    """Pour « annotate() » sur des joueurs."""
    # Un « OuterRef » par niveau de sous-requête traversé
    return _Nombre(_joues(Inscription.objects.filter(joueur=OuterRef(OuterRef("pk")))).values("pk"))


def nombre_joues_team() -> Subquery:
    """Pour « annotate() » sur des teams."""
    return _Nombre(_de_la_team(OuterRef(OuterRef("pk"))).values("pk"))
