"""Les nombres tirés des inscriptions. N'importe que les modèles et la lecture des tournois : sans cycle.

Aucun ne compte les alignés : rien ne doit dire combien une team en aligne.
"""

from typing import TYPE_CHECKING

from django.db.models import Count, IntegerField, OuterRef, Q, QuerySet, Subquery

from apps.inscriptions.models import Aligne, Inscription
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


def _joues(participation: Q) -> QuerySet[Tournoi]:
    """En cours ou terminés, hors Jeunes. La sous-requête ne répète pas un tournoi à plusieurs jeux."""
    lignes = Inscription.objects.filter(participation, etat__in=COMPTEES)
    joues = Tournoi.objects.filter(pk__in=lignes.values("epreuve__tournoi"), statut__in=ORGANISES)
    return joues.exclude(categorie=Tournoi.Categorie.JEUNES)


def _seul_ou_aligne(joueur: object, aligne: object) -> Q:
    return Q(joueur=joueur) | Q(pk__in=Aligne.objects.filter(joueur=aligne).values("inscription"))


def joues_par_joueur(joueur: Joueur) -> QuerySet[Tournoi]:
    return _joues(_seul_ou_aligne(joueur, joueur))


def joues_par_team(team: Team) -> QuerySet[Tournoi]:
    return _joues(Q(team=team))


def nombre_joues_joueur() -> Subquery:
    """Pour « annotate() » sur des joueurs."""
    # Un « OuterRef » par niveau de sous-requête traversé
    du_joueur = OuterRef(OuterRef("pk"))
    return _Nombre(_joues(_seul_ou_aligne(du_joueur, OuterRef(du_joueur))).values("pk"))


def nombre_joues_team() -> Subquery:
    """Pour « annotate() » sur des teams."""
    return _Nombre(_joues(Q(team=OuterRef(OuterRef("pk")))).values("pk"))
