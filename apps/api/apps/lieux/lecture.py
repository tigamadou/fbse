"""Lecture des lieux : seuls les publiés sortent. Les pages se lisent dans `selections.lecture.instantane()`."""

from dataclasses import dataclass

from django.contrib.postgres.lookups import Unaccent
from django.db.models import F, Prefetch, QuerySet
from django.db.models.functions import Lower

from apps.federation.models import Departement
from apps.joueurs.lecture import cle_de_tri, code_court
from apps.joueurs.recherche import mots, page_bornee
from apps.lieux.liens import PREFIXE
from apps.lieux.models import Lieu, PhotoDeLieu
from apps.tournois.lecture import Rattaches, nombre_organises, rattaches

PAR_PAGE = 12
CAPACITES = ("50", "100", "300", "1000")


@dataclass(frozen=True, kw_only=True)
class LigneLue:
    lieu: Lieu
    tournois: int
    photo: PhotoDeLieu | None


@dataclass(frozen=True, kw_only=True)
class Annuaire:
    base: int
    total: int
    page: int
    par_page: int
    departements: int
    lieux: list[LigneLue]
    filtre_departements: list[str]
    filtre_villes: list[str]
    filtre_equipements: list[str]


@dataclass(frozen=True, kw_only=True)
class FicheLue:
    lieu: Lieu
    photos: list[PhotoDeLieu]
    tournois: Rattaches
    code_court: str


def publies() -> QuerySet[Lieu]:
    return Lieu.objects.filter(publie=True)


def _photos() -> Prefetch[str]:
    return Prefetch("photos", queryset=PhotoDeLieu.objects.select_related("image"))


def annuaire(*, q: str, departement: str, ville: str, capacite: str, equipement: str, tri: str, page: str) -> Annuaire:
    """Une page de l'annuaire. Les choix des filtres sont ceux de toute la base ; une valeur inconnue est ignorée."""
    presentes = set(publies().values_list("ville", flat=True))

    selection = publies()
    for mot in mots(q):
        selection = selection.filter(nom__unaccent__icontains=mot)
    if departement in Departement.values:
        selection = selection.filter(departement=departement)
    if ville in presentes:
        selection = selection.filter(ville=ville)
    if capacite in CAPACITES:
        selection = selection.filter(capacite__gte=int(capacite))
    if equipement in Lieu.Equipement.values:
        selection = selection.filter(equipements__contains=[equipement])

    total = selection.count()
    page_servie = page_bornee(page, total, PAR_PAGE)
    debut = (page_servie - 1) * PAR_PAGE
    nom = Lower(Unaccent("nom"))
    ordre = [nom.asc(), F("slug").asc()]
    if tri != "nom":
        ordre.insert(0, F("nombre_tournois").desc())
    lieux = (selection.annotate(nombre_tournois=nombre_organises()).order_by(*ordre).prefetch_related(_photos()))[
        debut : debut + PAR_PAGE
    ]
    return Annuaire(
        base=publies().count(),
        total=total,
        page=page_servie,
        par_page=PAR_PAGE,
        # Sans le tri par défaut, qui entrerait dans le « distinct »
        departements=publies().order_by().values("departement").distinct().count(),
        lieux=[
            LigneLue(lieu=lieu, tournois=lieu.__dict__["nombre_tournois"], photo=next(iter(lieu.photos.all()), None))
            for lieu in lieux
        ],
        filtre_departements=list(Departement.values),
        filtre_villes=sorted(presentes, key=lambda nom: (cle_de_tri(nom), nom)),
        filtre_equipements=list(Lieu.Equipement.values),
    )


def lire_fiche(slug: str) -> FicheLue | None:
    """La page d'un lieu ; `None` s'il est absent ou non publié."""
    lieu = publies().filter(slug=slug).prefetch_related(_photos()).first()
    if lieu is None:
        return None
    return FicheLue(
        lieu=lieu,
        photos=list(lieu.photos.all()),
        tournois=rattaches(lieu.tournois.all()),
        code_court=code_court(PREFIXE, lieu.pk),
    )
