"""Lecture des communautés : seuls les publiées et les liens contrôlés sortent.

Les pages se lisent dans `selections.lecture.instantane()`.
"""

from dataclasses import dataclass

from django.contrib.postgres.lookups import Unaccent
from django.db.models import F, Prefetch, Q, QuerySet, Sum
from django.db.models.functions import Lower

from apps.communautes.liens import PREFIXE
from apps.communautes.models import Communaute, JeuDeLaCommunaute, LienDeJonction
from apps.federation.models import Departement
from apps.jeux.models import Jeu
from apps.joueurs.lecture import cle_de_tri
from apps.joueurs.recherche import mots, page_bornee
from apps.liens.models import Lien

PAR_PAGE = 12


@dataclass(frozen=True, kw_only=True)
class LigneLue:
    communaute: Communaute
    # Code du lien court « k » : le plus récent ; vide s'il n'y en a aucun
    code: str


@dataclass(frozen=True, kw_only=True)
class Annuaire:
    base: int
    total: int
    page: int
    par_page: int
    membres: int
    departements: int
    communautes: list[LigneLue]
    filtre_jeux: list[Jeu]
    filtre_villes: list[str]
    filtre_departements: list[str]


def publiees() -> QuerySet[Communaute]:
    return Communaute.objects.filter(publiee=True)


def liens_publies() -> Prefetch[str]:
    """Pour « prefetch_related » : les liens datés, dans l'ordre choisi, dans « liens_controles »."""
    controles = LienDeJonction.objects.filter(controle_le__isnull=False).order_by("ordre", "pk")
    return Prefetch("liens", queryset=controles, to_attr="liens_controles")


def _codes(communautes: list[Communaute]) -> dict[str, str]:
    """Le code le plus récent de chaque communauté, en une requête ; par cible."""
    cibles = [str(communaute.pk) for communaute in communautes]
    liens = Lien.objects.filter(prefixe=PREFIXE, cible__in=cibles).order_by("cible", "-cree_le", "-pk")
    return dict(liens.distinct("cible").values_list("cible", "code"))


def lignes(communautes: QuerySet[Communaute]) -> list[LigneLue]:
    """Jeux, liens publiés et codes chargés ici : un nombre de requêtes qui ne dépend pas du volume."""
    jeux = Prefetch("jeux", queryset=JeuDeLaCommunaute.objects.select_related("jeu"))
    lues = list(communautes.prefetch_related(jeux, liens_publies()))
    codes = _codes(lues)
    return [LigneLue(communaute=communaute, code=codes.get(str(communaute.pk), "")) for communaute in lues]


def annuaire(*, q: str, jeu: str, ville: str, departement: str, type_: str, tri: str, page: str) -> Annuaire:
    """Une page de l'annuaire. Les totaux et les choix des filtres sont ceux de toute la base ; une valeur inconnue est
    ignorée.
    """
    jeux = list(Jeu.objects.filter(actif=True).order_by("ordre", "nom", "pk"))
    presentes = set(publiees().exclude(ville="").values_list("ville", flat=True))

    selection = publiees()
    for mot in mots(q):
        selection = selection.filter(Q(nom__unaccent__icontains=mot) | Q(sigle__unaccent__icontains=mot))
    jeu_choisi = next((actif for actif in jeux if actif.slug == jeu), None)
    if jeu_choisi is not None:
        # Une communauté porte un jeu une fois : la jointure ne double aucune ligne
        selection = selection.filter(jeux__jeu=jeu_choisi)
    if ville in presentes:
        selection = selection.filter(ville=ville)
    if departement in Departement.values:
        selection = selection.filter(departement=departement)
    if type_ in Communaute.Type.values:
        selection = selection.filter(type=type_)

    total = selection.count()
    page_servie = page_bornee(page, total, PAR_PAGE)
    debut = (page_servie - 1) * PAR_PAGE
    ordre = [Lower(Unaccent("nom")).asc(), F("slug").asc()]
    if tri != "nom":
        ordre.insert(0, F("membres").desc())
    # Sans le tri par défaut, qui entrerait dans le « distinct »
    locales = publiees().exclude(departement="").order_by().values("departement")
    return Annuaire(
        base=publiees().count(),
        total=total,
        page=page_servie,
        par_page=PAR_PAGE,
        membres=publiees().aggregate(somme=Sum("membres"))["somme"] or 0,
        departements=locales.distinct().count(),
        communautes=lignes(selection.order_by(*ordre)[debut : debut + PAR_PAGE]),
        filtre_jeux=jeux,
        filtre_villes=sorted(presentes, key=lambda nom: (cle_de_tri(nom), nom)),
        filtre_departements=list(Departement.values),
    )
