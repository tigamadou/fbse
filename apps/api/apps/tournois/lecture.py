"""Lecture des tournois : les statuts, les nombres, les listes et les règles d'affichage que les autres apps partagent.

N'importe aucune app qui lit les tournois : toute app peut lire ce module sans cycle.
"""

from dataclasses import dataclass

from django.db.models import Case, Count, Q, QuerySet, Value, When

from apps.noyau.traduction import Langue, langue_servie, traduit
from apps.tournois.models import Tournoi

# Ni brouillon, ni à venir, ni annulé
ORGANISES = (Tournoi.Statut.EN_COURS, Tournoi.Statut.TERMINE)
# Ni brouillon, ni terminé, ni annulé
ANNONCES = (Tournoi.Statut.EN_COURS, Tournoi.Statut.A_VENIR, Tournoi.Statut.INSCRIPTIONS_OUVERTES)
A_VENIR_MAX, PASSES_MAX = 3, 6
# Tout sauf le brouillon
PUBLICS: tuple[str, ...] = tuple(statut for statut in Tournoi.Statut.values if statut != Tournoi.Statut.BROUILLON)
# Les textes qui décident de la langue d'un tournoi
TEXTES_TRADUITS = ("nom", "lieu", "presentation", "accueil", "materiel", "spectateurs", "annulation")


@dataclass(frozen=True, kw_only=True)
class Rattaches:
    """Les tournois d'un lieu ou d'une communauté : le nombre d'organisés et les deux listes montrées."""

    nombre: int
    a_venir: list[Tournoi]
    passes: list[Tournoi]


def nombre_organises() -> Count:
    """Le nombre de tournois organisés, pour « annotate() »."""
    return Count("tournois", filter=Q(tournois__statut__in=ORGANISES), distinct=True)


def rattaches(tournois: QuerySet[Tournoi]) -> Rattaches:
    """Les tournois en cours viennent en tête des annoncés. À lire dans un instantané."""
    en_cours_d_abord = Case(When(statut=Tournoi.Statut.EN_COURS, then=Value(0)), default=Value(1))
    annonces = tournois.filter(statut__in=ANNONCES).select_related("lieu_accueil")
    a_venir = annonces.order_by(en_cours_d_abord, "debut", "pk")
    passes = tournois.filter(statut=Tournoi.Statut.TERMINE).order_by("-fin", "-debut", "-pk")
    return Rattaches(
        nombre=tournois.filter(statut__in=ORGANISES).count(),
        a_venir=list(a_venir[:A_VENIR_MAX]),
        passes=list(passes[:PASSES_MAX]),
    )


def publies() -> QuerySet[Tournoi]:
    return Tournoi.objects.filter(statut__in=PUBLICS)


def statut_public(tournoi: Tournoi) -> str:
    """« a-venir » (inscriptions ouvertes comprises), « en-cours », « termine » ou « annule »."""
    if tournoi.statut not in PUBLICS:
        raise ValueError("Un brouillon n'a pas de statut montré.")
    if tournoi.statut == Tournoi.Statut.INSCRIPTIONS_OUVERTES:
        return Tournoi.Statut.A_VENIR.value
    return str(tournoi.statut)


def label(tournoi: Tournoi) -> str:
    if tournoi.officiel:
        return "officiel"
    return "homologue" if tournoi.homologue else "communautaire"


def lieu_affiche(tournoi: Tournoi, langue: Langue) -> str:
    """« En ligne », « nom, ville » du lieu de l'annuaire, sinon le texte libre. Le lieu est à précharger."""
    if tournoi.en_ligne:
        return "Online" if langue == "en" else "En ligne"
    lieu = tournoi.lieu_accueil
    if lieu is not None:
        return f"{lieu.nom}, {lieu.ville}"
    return traduit(tournoi, "lieu", langue) or tournoi.lieu_fr


def departement_affiche(tournoi: Tournoi) -> str:
    """Clé du département ; vide en ligne. Le lieu est à précharger."""
    if tournoi.en_ligne:
        return ""
    lieu = tournoi.lieu_accueil
    return tournoi.departement if lieu is None else lieu.departement


def langue_du_tournoi(tournoi: Tournoi, demandee: Langue) -> Langue:
    """Seule règle de langue d'un tournoi, partout. Le service tient étapes et points cohérents avec elle."""
    return langue_servie(tournoi, TEXTES_TRADUITS, demandee)
