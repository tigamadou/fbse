"""Lecture publique des jeux : liste, page d'un jeu et jeux qui ont une page."""

from dataclasses import dataclass

from django.db.models import Case, Count, Q, QuerySet, Value, When

from apps.accueil.services import TOURNOIS_ANNONCES
from apps.communautes.models import Communaute
from apps.jeux.liens import PREFIXE
from apps.jeux.models import Jeu
from apps.liens.models import Lien
from apps.textes.models import Document
from apps.tournois.models import Tournoi

# Ni brouillon, ni à venir, ni annulé
ORGANISES = (Tournoi.Statut.EN_COURS, Tournoi.Statut.TERMINE)
A_VENIR_MAX, COMMUNAUTES_MAX, PASSES_MAX = 3, 3, 4


@dataclass(frozen=True, kw_only=True)
class Fiche:
    jeu: Jeu
    reglement: Document | None
    # Code du lien court montré par le site : le plus récent ; vide s'il n'y en a aucun
    code_court: str
    tournois: int
    total_communautes: int
    a_venir: list[Tournoi]
    passes: list[Tournoi]
    communautes: list[Communaute]


def pages() -> QuerySet[Jeu]:
    """Les jeux qui ont une page : actifs, ou déjà ouverts puis désactivés."""
    return Jeu.objects.filter(Q(actif=True) | Q(ouvert_le__isnull=False))


def lister() -> list[Jeu]:
    organises = Count("tournois", filter=Q(tournois__statut__in=ORGANISES), distinct=True)
    actifs = Jeu.objects.filter(actif=True).select_related("logo").annotate(nombre_tournois=organises)
    # Tri explicite : annotate abandonne celui de Meta
    return list(actifs.order_by("ordre", "nom", "pk"))


def _reglement(jeu: Jeu) -> Document | None:
    """Servi seulement publié ; sa famille a pu changer depuis qu'il a été rattaché."""
    document = jeu.reglement
    if document is None or not document.publie or document.famille != Document.Famille.REGLEMENT_SPORTIF:
        return None
    return document


def lire_fiche(slug: str) -> Fiche | None:
    """La page d'un jeu, en un nombre de requêtes constant. À lire dans un instantané."""
    jeu = pages().filter(slug=slug).select_related("logo", "banniere", "image", "reglement").first()
    if jeu is None:
        return None
    tournois = Tournoi.objects.filter(jeux=jeu)
    communautes = Communaute.objects.filter(jeu=jeu)
    liens = Lien.objects.filter(prefixe=PREFIXE, cible=str(jeu.pk)).order_by("-cree_le", "-pk")
    en_cours_d_abord = Case(When(statut=Tournoi.Statut.EN_COURS, then=Value(0)), default=Value(1))
    a_venir = tournois.filter(statut__in=TOURNOIS_ANNONCES).order_by(en_cours_d_abord, "debut", "pk")
    passes = tournois.filter(statut=Tournoi.Statut.TERMINE).order_by("-fin", "-debut", "-pk")
    return Fiche(
        jeu=jeu,
        reglement=_reglement(jeu),
        code_court=liens.values_list("code", flat=True).first() or "",
        tournois=tournois.filter(statut__in=ORGANISES).count(),
        total_communautes=communautes.count(),
        a_venir=list(a_venir[:A_VENIR_MAX]),
        passes=list(passes[:PASSES_MAX]),
        communautes=list(communautes.order_by("-membres", "nom", "pk")[:COMMUNAUTES_MAX]),
    )
