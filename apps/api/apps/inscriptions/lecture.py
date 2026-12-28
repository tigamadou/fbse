"""Les participants montrés d'une épreuve. À lire dans `selections.lecture.instantane()`.

`affichables()` décide seul qui est nommé, joueurs et alignés ; un tournoi Jeunes ne nomme personne. Rien ne dit
combien une team aligne : ne lire les alignés que par `alignes_affiches`, jamais par `alignes`.
"""

from dataclasses import dataclass

from django.contrib.postgres.lookups import Unaccent
from django.db.models import F, Prefetch, QuerySet
from django.db.models.functions import Lower

from apps.inscriptions.models import Aligne, Inscription
from apps.inscriptions.nombres import COMPTEES
from apps.joueurs.lecture import affichables
from apps.joueurs.recherche import page_bornee
from apps.teams.models import Passage
from apps.tournois.models import Participants, Tournoi, TournoiJeu

PAR_PAGE = 48


@dataclass(frozen=True, kw_only=True)
class PageParticipants:
    # Comptées de l'épreuve ; total : celles qui peuvent être montrées
    inscrits: int
    non_affiches: int
    total: int
    page: int
    par_page: int
    inscriptions: list[Inscription]


def _joueurs(comptees: QuerySet[Inscription]) -> QuerySet[Inscription]:
    """Les retenus sont écartés avant le tri et la pagination. Les passages actuels sont dans `joueur.actuels`."""
    actuels = Passage.objects.filter(sortie=None).select_related("team")
    return (
        comptees.filter(joueur__in=affichables())
        .order_by(F("tete_de_serie").asc(nulls_last=True), Lower(Unaccent("joueur__pseudo")), "joueur__slug")
        .select_related("joueur__image")
        .prefetch_related(Prefetch("joueur__passages", queryset=actuels, to_attr="actuels"))
    )


def _teams(comptees: QuerySet[Inscription]) -> QuerySet[Inscription]:
    """Toutes les teams ; dans `alignes_affiches`, les seuls affichables, par pseudo : ni rôle ni ordre de saisie."""
    alignes = (
        Aligne.objects.filter(joueur__in=affichables())
        .select_related("joueur")
        .order_by(Lower(Unaccent("joueur__pseudo")), "joueur__slug")
    )
    return (
        comptees.order_by(F("tete_de_serie").asc(nulls_last=True), Lower(Unaccent("team__nom")), "team__slug")
        .select_related("team__logo")
        .prefetch_related(Prefetch("alignes", queryset=alignes, to_attr="alignes_affiches"))
    )


def participants(epreuve: TournoiJeu, page: str) -> PageParticipants:
    """Une page des participants ; `page` est le paramètre d'adresse, ramené dans les bornes."""
    comptees = Inscription.objects.filter(epreuve=epreuve, etat__in=COMPTEES)
    inscrits = comptees.count()
    if epreuve.tournoi.categorie == Tournoi.Categorie.JEUNES:
        montrees, total = Inscription.objects.none(), 0
    else:
        montrees = _joueurs(comptees) if epreuve.participants == Participants.JOUEURS else _teams(comptees)
        total = montrees.count()
    page_servie = page_bornee(page, total, PAR_PAGE)
    debut = (page_servie - 1) * PAR_PAGE
    return PageParticipants(
        inscrits=inscrits,
        non_affiches=inscrits - total,
        total=total,
        page=page_servie,
        par_page=PAR_PAGE,
        inscriptions=list(montrees[debut : debut + PAR_PAGE]),
    )
