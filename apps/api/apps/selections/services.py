"""Seule porte d'écriture des sélections : tout est validé avant d'écrire, dans une transaction."""

from collections.abc import Sequence
from dataclasses import dataclass
from datetime import date
from typing import cast

from django.db import models, transaction
from django.db.models import Q
from django.utils import timezone

from apps.actualites.blocs import ArticleRefuse, verifier_sans_balise
from apps.images.models import Image
from apps.jeux.models import Jeu
from apps.joueurs.models import Joueur
from apps.liens.models import Lien
from apps.liens.services import creer_lien
from apps.selections.liens import PREFIXE
from apps.selections.mineurs import RegleMineurs
from apps.selections.models import Echeance, Effectif, Resultat, Selection, Staff

ETAPES_MAX = 5
ETAPE = {"titre": 80, "texte": 500}
# Borne des entiers positifs de PostgreSQL
ENTIER_MAX = 2**31 - 1


class SelectionRefusee(Exception):
    """Contenu qui ne convient pas ; le message nomme le champ."""


@dataclass(frozen=True, kw_only=True)
class DonneesSelection:
    jeu: Jeu
    categorie: str
    saison: str
    image: Image | None = None
    accroche_fr: str = ""
    accroche_en: str = ""
    etapes_fr: Sequence[object] = ()
    etapes_en: Sequence[object] = ()


@dataclass(frozen=True, kw_only=True)
class DonneesLigne:
    joueur: Joueur
    statut: str
    capitaine: bool = False
    nombre_selections: int | None = None
    rang: int | None = None


@dataclass(frozen=True, kw_only=True)
class DonneesStaff:
    nom: str
    role_fr: str
    role_en: str = ""


@dataclass(frozen=True, kw_only=True)
class DonneesEcheance:
    nom_fr: str
    debut: date
    precision: str
    type: str
    selections: Sequence[Selection]
    nom_en: str = ""
    lieu_fr: str = ""
    lieu_en: str = ""


@dataclass(frozen=True, kw_only=True)
class DonneesResultat:
    selection: Selection
    rang: int
    competition_fr: str
    mois: date
    competition_en: str = ""
    joueur: Joueur | None = None


def _simple(nom: str, valeur: str, maximum: int, obligatoire: bool = False) -> str:
    texte = valeur.strip()
    if obligatoire and not texte:
        raise SelectionRefusee(f"{nom} : obligatoire")
    if len(texte) > maximum:
        raise SelectionRefusee(f"{nom} : {maximum} caractères au plus")
    try:
        verifier_sans_balise(texte)
    except ArticleRefuse as refus:
        raise SelectionRefusee(f"{nom} : {refus}") from refus
    return texte


def _texte(modele: type[models.Model], nom: str, valeur: str, obligatoire: bool = False) -> str:
    """Texte borné à la taille du champ du modèle."""
    champ = cast("models.CharField[str, str]", modele._meta.get_field(nom))
    return _simple(nom, valeur, cast(int, champ.max_length), obligatoire)


def _choix(nom: str, valeur: str, permises: Sequence[str]) -> str:
    if valeur not in permises:
        raise SelectionRefusee(f"{nom} : valeur inconnue")
    return valeur


def _entier(nom: str, valeur: int, minimum: int) -> int:
    if not minimum <= valeur <= ENTIER_MAX:
        raise SelectionRefusee(f"{nom} : entre {minimum} et {ENTIER_MAX}")
    return valeur


def _etapes(nom: str, etapes: Sequence[object]) -> list[dict[str, str]]:
    if len(etapes) > ETAPES_MAX:
        raise SelectionRefusee(f"{nom} : {ETAPES_MAX} étapes au plus")
    valides = []
    for etape in etapes:
        if not isinstance(etape, dict) or set(etape) != set(ETAPE):
            raise SelectionRefusee(f"{nom} : chaque étape a un titre et un texte, rien d'autre")
        if not all(isinstance(etape[cle], str) for cle in ETAPE):
            raise SelectionRefusee(f"{nom} : le titre et le texte sont des chaînes")
        valides.append({cle: _simple(f"{nom} ({cle})", etape[cle], maximum, True) for cle, maximum in ETAPE.items()})
    return valides


def _verrouiller(selection: Selection) -> None:
    """Relit la ligne et la réserve jusqu'à la fin de la transaction.

    Sans cela, un objet périmé ou deux écritures à la fois republieraient une sélection retirée, ou laisseraient la
    photo d'équipe d'un joueur retenu.
    """
    try:
        selection.refresh_from_db(from_queryset=Selection.objects.select_for_update())
    except Selection.DoesNotExist as absente:
        raise SelectionRefusee("selection : n'existe plus") from absente


def _reserver(objet: models.Model) -> None:
    """Réserve la ligne d'un objet existant ; refuse celui dont elle a disparu, que `save()` recréerait."""
    # `_state.adding` et non `pk` : `delete()` vide la clé de l'objet supprimé
    verrou = type(objet)._default_manager.select_for_update().filter(pk=objet.pk)
    if not objet._state.adding and verrou.first() is None:
        raise SelectionRefusee(f"{objet._meta.model_name} : n'existe plus")


def _refuser_les_nommes(joueurs: Q) -> None:
    """Un joueur nommé n'entre pas en Jeunes : son nom se retire d'abord.

    Les joueurs restent réservés jusqu'à la fin de la transaction, aucun nom ne s'écrit avant le marquage.
    """
    # La sous-requête évite de réserver les lignes d'effectif
    cibles = Joueur.objects.filter(pk__in=Joueur.objects.filter(joueurs).values("pk"))
    reserves = cibles.select_for_update().order_by("pk")
    pseudos = sorted(joueur.pseudo for joueur in reserves if joueur.nom_complet)
    if pseudos:
        raise SelectionRefusee(f"joueur : {', '.join(pseudos)} : retirer le nom avant une sélection Jeunes")


def _marquer(joueurs: Q) -> None:
    """Un joueur entré en Jeunes est marqué mineur ; seul `enregistrer_joueur` lève le marqueur."""
    Joueur.objects.filter(joueurs).update(mineur=True)


@transaction.atomic
def enregistrer_selection(donnees: DonneesSelection, selection: Selection | None = None) -> Selection:
    """Crée la sélection, en brouillon, ou remplace son contenu."""
    categorie = _choix("categorie", donnees.categorie, Selection.Categorie.values)
    saison = _texte(Selection, "saison", donnees.saison, True)
    accroche_fr = _texte(Selection, "accroche_fr", donnees.accroche_fr)
    accroche_en = _texte(Selection, "accroche_en", donnees.accroche_en)
    etapes_fr = _etapes("etapes_fr", donnees.etapes_fr)
    etapes_en = _etapes("etapes_en", donnees.etapes_en)
    if etapes_fr and not accroche_fr:
        raise SelectionRefusee("accroche_fr : obligatoire avec des étapes")
    if accroche_fr and not etapes_fr:
        raise SelectionRefusee("etapes_fr : au moins une étape avec l'accroche")
    if etapes_en and len(etapes_en) != len(etapes_fr):
        raise SelectionRefusee("etapes_en : autant d'étapes qu'en français")

    if selection is None:
        selection = Selection()
    else:
        _verrouiller(selection)
    publiee = selection.publiee_le is not None
    if publiee and donnees.jeu.pk != selection.jeu_id:
        raise SelectionRefusee("jeu : figé après la première publication")
    if publiee and categorie != selection.categorie:
        raise SelectionRefusee("categorie : figée après la première publication")
    slug = selection.slug if publiee else f"{donnees.jeu.slug}-{categorie}"
    autres = Selection.objects.exclude(pk=selection.pk)
    if autres.filter(Q(jeu=donnees.jeu, categorie=categorie) | Q(slug=slug)).exists():
        raise SelectionRefusee("categorie : ce jeu a déjà une sélection dans cette catégorie")

    if categorie == Selection.Categorie.JEUNES and selection.pk is not None:
        _refuser_les_nommes(Q(effectifs__selection=selection))

    selection.jeu, selection.categorie, selection.saison = donnees.jeu, categorie, saison
    selection.image, selection.slug = donnees.image, slug
    selection.accroche_fr, selection.accroche_en = accroche_fr, accroche_en
    selection.etapes_fr, selection.etapes_en = etapes_fr, etapes_en
    selection.save()
    if categorie == Selection.Categorie.JEUNES:
        _marquer(Q(effectifs__selection=selection))
    return selection


@transaction.atomic
def enregistrer_effectif(selection: Selection, lignes: Sequence[DonneesLigne]) -> None:
    """Remplace tout l'effectif, dans l'ordre donné."""
    for ligne in lignes:
        _choix("statut", ligne.statut, Effectif.Statut.values)
        if ligne.nombre_selections is not None:
            _entier("nombre_selections", ligne.nombre_selections, 0)
        if ligne.rang is not None:
            _entier("rang", ligne.rang, 1)
    identifiants = {ligne.joueur.pk for ligne in lignes}
    if len(identifiants) != len(lignes):
        raise SelectionRefusee("joueur : inscrit deux fois")
    if sum(ligne.capitaine for ligne in lignes) > 1:
        raise SelectionRefusee("capitaine : un seul au plus")

    _verrouiller(selection)
    if selection.categorie == Selection.Categorie.JEUNES:
        _refuser_les_nommes(Q(pk__in=identifiants))
    # Lue avant l'écriture : sortir d'une sélection Jeunes ne doit pas changer la réponse
    regle = RegleMineurs.charger()
    sortants = Joueur.objects.filter(effectifs__selection=selection).exclude(pk__in=identifiants)
    # La photo d'équipe montre peut-être encore le joueur, et la retenue à la lecture ne jouerait plus
    if selection.image_id is not None and any(regle.est_retenu(joueur) for joueur in sortants):
        selection.image = None
        selection.save(update_fields=["image"])

    Effectif.objects.filter(selection=selection).delete()
    Effectif.objects.bulk_create(
        Effectif(
            selection=selection,
            joueur=ligne.joueur,
            statut=ligne.statut,
            capitaine=ligne.capitaine,
            nombre_selections=ligne.nombre_selections,
            rang=ligne.rang,
            ordre=ordre,
        )
        for ordre, ligne in enumerate(lignes)
    )
    if selection.categorie == Selection.Categorie.JEUNES:
        _marquer(Q(pk__in=identifiants))


@transaction.atomic
def enregistrer_staff(selection: Selection, membres: Sequence[DonneesStaff]) -> None:
    """Remplace tout le staff, dans l'ordre donné."""
    _verrouiller(selection)
    nouveaux = [
        Staff(
            selection=selection,
            nom=_texte(Staff, "nom", membre.nom, True),
            role_fr=_texte(Staff, "role_fr", membre.role_fr, True),
            role_en=_texte(Staff, "role_en", membre.role_en),
            ordre=ordre,
        )
        for ordre, membre in enumerate(membres)
    ]
    Staff.objects.filter(selection=selection).delete()
    Staff.objects.bulk_create(nouveaux)


@transaction.atomic
def enregistrer_echeance(donnees: DonneesEcheance, echeance: Echeance | None = None) -> Echeance:
    textes = {
        "nom_fr": _texte(Echeance, "nom_fr", donnees.nom_fr, True),
        "nom_en": _texte(Echeance, "nom_en", donnees.nom_en),
        "lieu_fr": _texte(Echeance, "lieu_fr", donnees.lieu_fr),
        "lieu_en": _texte(Echeance, "lieu_en", donnees.lieu_en),
    }
    precision = _choix("precision", donnees.precision, Echeance.Precision.values)
    nature = _choix("type", donnees.type, Echeance.Type.values)
    if not donnees.selections:
        raise SelectionRefusee("selections : au moins une")

    echeance = echeance or Echeance()
    _reserver(echeance)
    for nom, valeur in textes.items():
        setattr(echeance, nom, valeur)
    echeance.precision, echeance.type = precision, nature
    au_mois = precision == Echeance.Precision.MOIS
    echeance.debut = donnees.debut.replace(day=1) if au_mois else donnees.debut
    echeance.save()
    echeance.selections.set(donnees.selections)
    return echeance


@transaction.atomic
def enregistrer_resultat(donnees: DonneesResultat, resultat: Resultat | None = None) -> Resultat:
    """Le résultat d'un mineur est conservé : son nom n'est retenu qu'à la lecture."""
    rang = _entier("rang", donnees.rang, 1)
    competition_fr = _texte(Resultat, "competition_fr", donnees.competition_fr, True)
    competition_en = _texte(Resultat, "competition_en", donnees.competition_en)

    resultat = resultat or Resultat()
    _reserver(resultat)
    resultat.selection, resultat.joueur, resultat.rang = donnees.selection, donnees.joueur, rang
    resultat.competition_fr, resultat.competition_en = competition_fr, competition_en
    resultat.mois = donnees.mois.replace(day=1)
    resultat.save()
    return resultat


@transaction.atomic
def publier(selection: Selection, code: str | None = None) -> Selection:
    """Rend la sélection visible et lui donne un lien court, `code` s'il est choisi.

    Un code refusé (`CodeDejaPris`, `CodeInvalide`) ne publie rien.
    """
    _verrouiller(selection)
    cible = str(selection.pk)
    if code is not None:
        creer_lien(PREFIXE, cible, code)
    elif not Lien.objects.filter(prefixe=PREFIXE, cible=cible).exists():
        creer_lien(PREFIXE, cible)
    selection.etat = Selection.Etat.PUBLIEE
    selection.publiee_le = selection.publiee_le or timezone.now()
    selection.save(update_fields=["etat", "publiee_le"])
    return selection


@transaction.atomic
def retirer(selection: Selection) -> Selection:
    """Sort une sélection publiée du site ; elle reste en base et ses liens répondent « supprimé »."""
    _verrouiller(selection)
    if selection.etat != Selection.Etat.PUBLIEE:
        raise SelectionRefusee("etat : seule une sélection publiée peut être retirée")
    selection.etat = Selection.Etat.RETIREE
    selection.save(update_fields=["etat"])
    return selection
