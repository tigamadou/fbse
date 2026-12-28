"""La lecture de l'annuaire des tournois. Les pages se lisent dans `selections.lecture.instantane()`."""

import calendar
import re
from collections.abc import Sequence
from dataclasses import dataclass
from datetime import date, timedelta

from django.contrib.postgres.lookups import Unaccent
from django.db.models import Case, Expression, F, Q, QuerySet, Value, When
from django.db.models.expressions import OrderBy
from django.db.models.functions import Lower

from apps.communautes.lecture import publiees
from apps.communautes.models import Communaute
from apps.federation.models import Departement
from apps.inscriptions.nombres import inscrits
from apps.jeux.models import Jeu
from apps.joueurs.recherche import mots, page_bornee
from apps.lieux.lecture import publies as lieux_publies
from apps.lieux.models import Lieu
from apps.tournois.lecture import ANNONCES, publies
from apps.tournois.models import Tournoi, TournoiJeu

PAR_PAGE = 20
EN_LIGNE = "en-ligne"
# Vérifiée avant toute requête : la base refuse le caractère nul
ADRESSE = re.compile(r"[A-Za-z0-9_-]{1,120}")
# Les statuts demandés par leur nom ; sans l'un d'eux, les tournois annoncés
STATUTS: dict[str, tuple[str, ...]] = {
    "a-venir": (Tournoi.Statut.A_VENIR, Tournoi.Statut.INSCRIPTIONS_OUVERTES),
    "en-cours": (Tournoi.Statut.EN_COURS,),
    "termine": (Tournoi.Statut.TERMINE,),
    "annule": (Tournoi.Statut.ANNULE,),
}
# Le label demandé et la valeur de « officiel » : « communautaire » comprend les homologués
LABELS = {"officiel": True, "communautaire": False}
# Les textes où la recherche lit : le nom et le lieu
CHAMPS_CHERCHES = ("nom_fr", "nom_en", "lieu_fr", "lieu_en", "lieu_accueil__nom", "lieu_accueil__ville")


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


def filtrer_jeux(selection: QuerySet[Tournoi], demandes: Sequence[str], actifs: list[Jeu]) -> QuerySet[Tournoi]:
    """Les tournois de l'un des jeux actifs reconnus ; aucun reconnu : pas de filtre."""
    reconnus = [jeu for jeu in actifs if jeu.slug in demandes]
    if not reconnus:
        return selection
    # Sous-requête : une jointure répéterait les tournois et fausserait les nombres
    return selection.filter(pk__in=TournoiJeu.objects.filter(jeu__in=reconnus).values("tournoi"))


def filtrer_departement(selection: QuerySet[Tournoi], departement: str) -> QuerySet[Tournoi]:
    if departement == EN_LIGNE:
        return selection.filter(en_ligne=True)
    if departement not in Departement.values:
        return selection
    # Rattaché, le tournoi a le département de son lieu et le sien est vide
    return selection.filter(Q(departement=departement) | Q(lieu_accueil__departement=departement))


def _rechercher(selection: QuerySet[Tournoi], q: str) -> QuerySet[Tournoi]:
    for mot in mots(q):
        champs = (Q(**{f"{champ}__unaccent__icontains": mot}) for champ in CHAMPS_CHERCHES)
        selection = selection.filter(Q(*champs, _connector=Q.OR))
    return selection


def decaler_mois(jour: date, mois: int) -> date:
    """Le même quantième `mois` plus tard ou plus tôt, ramené au dernier jour du mois."""
    ecart, rang = divmod(jour.month - 1 + mois, 12)
    annee, numero = jour.year + ecart, rang + 1
    return date(annee, numero, min(jour.day, calendar.monthrange(annee, numero)[1]))


def fenetre(periode: str, *, passe: bool, aujourdhui: date) -> tuple[date, date] | None:
    """Les bornes, comprises, d'une période comptée vers l'avenir ou, si `passe`, vers le passé."""
    if periode == "30-jours":
        ecart = timedelta(days=30)
        autre = aujourdhui - ecart if passe else aujourdhui + ecart
    elif periode == "3-mois":
        autre = decaler_mois(aujourdhui, -3 if passe else 3)
    elif periode == "saison":
        # L'année civile, jusqu'à ce que la 4c définisse les saisons
        autre = date(aujourdhui.year, 1, 1) if passe else date(aujourdhui.year, 12, 31)
    else:
        return None
    return (autre, aujourdhui) if passe else (aujourdhui, autre)


def _ordre(tri: str, sens: str, *, passe: bool) -> list[OrderBy]:
    """La colonne choisie et son sens, puis le nom et l'adresse pour départager."""
    colonnes: list[F | Expression]
    if tri == "participants":
        colonnes, descendant = [F("nombre_inscrits")], True
    elif tri == "nom":
        colonnes, descendant = [nom_sans_accent()], False
    elif passe:
        colonnes, descendant = [F("fin"), F("debut")], True
    else:
        en_cours_d_abord = Case(When(statut=Tournoi.Statut.EN_COURS, then=Value(0)), default=Value(1))
        colonnes, descendant = [en_cours_d_abord, F("debut"), F("fin")], False
    if sens in ("asc", "desc"):
        descendant = sens == "desc"
    choisies = [OrderBy(colonne, descending=descendant) for colonne in colonnes]
    return [*choisies, nom_sans_accent().asc(), F("slug").asc()]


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

    lieu_choisi = lieux_publies().filter(slug=lieu).first() if ADRESSE.fullmatch(lieu) else None
    communaute_choisie = publiees().filter(slug=communaute).first() if ADRESSE.fullmatch(communaute) else None

    # Les terminés se lisent vers le passé : la période et le tri par date s'y retournent
    passe = statut == Tournoi.Statut.TERMINE
    selection = publies().filter(statut__in=STATUTS.get(statut, ANNONCES))
    selection = filtrer_departement(filtrer_jeux(_rechercher(selection, q), jeux, actifs), departement)
    if label in LABELS:
        selection = selection.filter(officiel=LABELS[label])
    if categorie in Tournoi.Categorie.values:
        selection = selection.filter(categorie=categorie)
    if lieu_choisi is not None:
        selection = selection.filter(lieu_accueil=lieu_choisi)
    if communaute_choisie is not None:
        selection = selection.filter(communaute=communaute_choisie)
    bornes = fenetre(periode, passe=passe, aujourdhui=aujourdhui)
    if bornes is not None:
        # Un tournoi compte s'il touche la fenêtre
        bas, haut = bornes
        selection = selection.filter(debut__lte=haut, fin__gte=bas)

    total = selection.count()
    page_servie = page_bornee(page, total, PAR_PAGE)
    debut = (page_servie - 1) * PAR_PAGE
    lignes = (
        selection.annotate(nombre_inscrits=inscrits())
        .select_related("lieu_accueil")
        .prefetch_related("liaisons__jeu")
        .order_by(*_ordre(tri, sens, passe=passe))
    )[debut : debut + PAR_PAGE]
    return Annuaire(
        tournois=[LigneLue(tournoi=t, inscrits=t.__dict__["nombre_inscrits"]) for t in lignes],
        base=non_annules().count(),
        total=total,
        page=page_servie,
        par_page=PAR_PAGE,
        jeux=actifs,
        lieu=lieu_choisi,
        communaute=communaute_choisie,
    )
