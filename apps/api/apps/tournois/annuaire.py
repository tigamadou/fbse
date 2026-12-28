"""La lecture de l'annuaire des tournois. Les pages se lisent dans `selections.lecture.instantane()`."""

from collections.abc import Sequence
from dataclasses import dataclass
from datetime import date

from django.contrib.postgres.lookups import Unaccent
from django.db.models import Case, QuerySet, Value, When
from django.db.models.expressions import OrderBy
from django.db.models.functions import Lower

from apps.communautes.models import Communaute
from apps.inscriptions.nombres import inscrits
from apps.jeux.models import Jeu
from apps.joueurs.recherche import page_bornee
from apps.lieux.models import Lieu
from apps.tournois.lecture import ANNONCES, publies
from apps.tournois.models import Tournoi

PAR_PAGE = 20


@dataclass(frozen=True, kw_only=True)
class LigneLue:
    tournoi: Tournoi
    inscrits: int


@dataclass(frozen=True, kw_only=True)
class Annuaire:
    base: int
    total: int
    page: int
    par_page: int
    tournois: list[LigneLue]
    jeux: list[Jeu]
    # Ceux dont le filtre est appliqué
    lieu: Lieu | None
    communaute: Communaute | None


def non_annules() -> QuerySet[Tournoi]:
    """Les tournois publiés, hors annulés : ceux que comptent la base de l'annuaire et le calendrier."""
    return publies().exclude(statut=Tournoi.Statut.ANNULE)


def nom_sans_accent() -> Lower:
    return Lower(Unaccent("nom_fr"))


def annuaire(
    *,
    q: str,
    jeux: Sequence[str],
    statut: str,
    label: str,
    categorie: str,
    departement: str,
    periode: str,
    lieu: str,
    communaute: str,
    tri: str,
    sens: str,
    page: str,
    aujourdhui: date,
) -> Annuaire:
    """Une page de l'annuaire ; une valeur inconnue est ignorée."""
    actifs = list(Jeu.objects.filter(actif=True))

    selection = publies().filter(statut__in=ANNONCES)

    total = selection.count()
    page_servie = page_bornee(page, total, PAR_PAGE)
    debut = (page_servie - 1) * PAR_PAGE
    en_cours_d_abord = Case(When(statut=Tournoi.Statut.EN_COURS, then=Value(0)), default=Value(1))
    ordre: list[str | OrderBy] = [en_cours_d_abord.asc(), "debut", "fin", nom_sans_accent().asc(), "slug"]
    lignes = (
        selection.annotate(nombre_inscrits=inscrits())
        .select_related("lieu_accueil")
        .prefetch_related("liaisons__jeu")
        .order_by(*ordre)
    )[debut : debut + PAR_PAGE]
    return Annuaire(
        tournois=[LigneLue(tournoi=t, inscrits=t.__dict__["nombre_inscrits"]) for t in lignes],
        base=non_annules().count(),
        total=total,
        page=page_servie,
        par_page=PAR_PAGE,
        jeux=actifs,
        lieu=None,
        communaute=None,
    )
