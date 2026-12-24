"""Lecture publique des sélections publiées : liste, palmarès, échéances à venir et état d'une fiche."""

from collections.abc import Iterator
from contextlib import contextmanager
from dataclasses import dataclass

from django.db import connection, transaction
from django.db.models import Case, Prefetch, Q, QuerySet, Value, When
from django.utils import timezone

from apps.jeux.models import Jeu
from apps.liens.models import Lien
from apps.liens.services import Absent
from apps.selections.liens import PREFIXE
from apps.selections.models import Echeance, Resultat, Selection

PALMARES_MAX = 8
ECHEANCES_MAX = 6


@dataclass(frozen=True)
class Page:
    jeux: list[Jeu]
    selections: list[Selection]
    palmares: list[Resultat]
    echeances: list[Echeance]


@contextmanager
def instantane() -> Iterator[None]:
    """Toutes les requêtes du bloc voient le même état de la base, celui de la première.

    Sans cela, une écriture validée entre deux requêtes mêlerait l'ancienne photo d'équipe au nouvel effectif, ou
    nommerait un joueur que la règle chargée ne connaît pas encore.
    """
    # Dans la transaction d'un test, l'isolement ne change plus ; ailleurs, `durable` refuse une transaction englobante
    a_isoler = not connection.in_atomic_block
    with transaction.atomic(durable=True):
        if a_isoler:
            with connection.cursor() as curseur:
                curseur.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ")
        yield


def _ordonnees(selections: QuerySet[Selection]) -> QuerySet[Selection]:
    """Ordre des cartes : ordre des jeux, puis Open, Féminin, Jeunes."""
    rangs = [When(categorie=categorie, then=Value(rang)) for rang, categorie in enumerate(Selection.Categorie.values)]
    return selections.order_by("jeu__ordre", "jeu__nom", Case(*rangs))


def _concernees() -> QuerySet[Selection]:
    """Les sélections citées par une échéance : les seules publiées."""
    publiees_ = Selection.objects.filter(etat=Selection.Etat.PUBLIEE).select_related("jeu")
    return _ordonnees(publiees_)


def a_venir(echeances: QuerySet[Echeance]) -> QuerySet[Echeance]:
    """Une échéance au mois près reste à venir jusqu'à la fin du mois."""
    aujourd_hui = timezone.localdate()
    au_jour = Q(precision=Echeance.Precision.JOUR, debut__gte=aujourd_hui)
    au_mois = Q(precision=Echeance.Precision.MOIS, debut__gte=aujourd_hui.replace(day=1))
    return echeances.filter(au_jour | au_mois).order_by("debut", "pk")


def publiees() -> QuerySet[Selection]:
    """Sélections publiées, dans l'ordre des cartes, avec leur effectif et leurs échéances à venir."""
    echeances = a_venir(Echeance.objects.all()).prefetch_related(Prefetch("selections", queryset=_concernees()))
    selections = Selection.objects.filter(etat=Selection.Etat.PUBLIEE).select_related("jeu", "image")
    return _ordonnees(selections).prefetch_related(
        "effectif__joueur__image", Prefetch("echeances", queryset=echeances, to_attr="echeances_a_venir")
    )


def echeances_de(selection: Selection) -> list[Echeance]:
    """Échéances à venir d'une sélection venue de `publiees()`, préparations comprises."""
    echeances: list[Echeance] = selection.__dict__["echeances_a_venir"]
    return echeances


def prochaine(selection: Selection) -> Echeance | None:
    """Première compétition à venir, jamais une préparation. La sélection vient de `publiees()`."""
    competitions = (e for e in echeances_de(selection) if e.type == Echeance.Type.COMPETITION)
    return next(competitions, None)


def lister(jeu: str, categorie: str) -> Page:
    """Page de la liste. Les filtres n'agissent que sur les cartes ; une valeur inconnue est ignorée."""
    jeux = list(Jeu.objects.filter(actif=True))
    selections = publiees()
    if any(actif.code == jeu for actif in jeux):
        selections = selections.filter(jeu__code=jeu)
    if categorie in Selection.Categorie.values:
        selections = selections.filter(categorie=categorie)

    palmares = Resultat.objects.filter(selection__etat=Selection.Etat.PUBLIEE).select_related(
        "selection__jeu", "joueur"
    )
    competitions = Echeance.objects.filter(
        type=Echeance.Type.COMPETITION, selections__etat=Selection.Etat.PUBLIEE
    ).distinct()
    return Page(
        jeux,
        list(selections),
        list(palmares.order_by("-mois", "rang", "pk")[:PALMARES_MAX]),
        list(a_venir(competitions).prefetch_related(Prefetch("selections", queryset=_concernees()))[:ECHEANCES_MAX]),
    )


def etat_public(slug: str) -> Selection | Absent:
    """La sélection publiée ; « supprimé » si elle l'a été puis retirée ; sinon rien qui dise qu'elle existe."""
    selection = publiees().filter(slug=slug).first()
    if selection is not None:
        return selection
    retirees = Selection.objects.filter(slug=slug, etat=Selection.Etat.RETIREE, publiee_le__isnull=False)
    return Absent.SUPPRIME if retirees.exists() else Absent.INTROUVABLE


def code_courant(selection: Selection) -> str:
    """Code du lien court montré par le site : le plus récent ; vide s'il n'y en a aucun."""
    liens = Lien.objects.filter(prefixe=PREFIXE, cible=str(selection.pk)).order_by("-cree_le", "-pk")
    return liens.values_list("code", flat=True).first() or ""
