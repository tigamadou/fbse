"""Seule porte d'écriture des tournois : tout est validé avant d'écrire."""

from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from datetime import date, datetime, time
from zoneinfo import ZoneInfo

from django.db import IntegrityError, transaction
from django.db.models import F, ProtectedError
from django.utils import timezone
from django.utils.text import slugify

from apps.actualites.blocs import ArticleRefuse, verifier_sans_balise
from apps.communautes.models import Communaute
from apps.federation.models import Departement
from apps.images.models import Image
from apps.jeux.models import Jeu
from apps.joueurs.services import creer_lien_court, motif_du_refus
from apps.liens.models import Lien
from apps.liens.services import creer_lien
from apps.lieux.models import Lieu
from apps.textes.models import Document
from apps.tournois.lecture import langue_du_tournoi
from apps.tournois.liens import PREFIXE, code_souhaite
from apps.tournois.models import (
    AGE_MINIMUM,
    ETAPES_MAX,
    FUSEAU_DU_BENIN,
    PLACES_MAX,
    PLACES_MIN,
    POINTS_MAX,
    Categorie,
    EtapeDuDeroule,
    Participants,
    Tournoi,
    TournoiJeu,
)

# Celui de « matchs », jamais importée ici
PREFIXE_BRACKET = "b"
AGE_MAXIMUM = 99
PARTICIPATION_MAX = 2_147_483_647
NOM_MAX, LIEU_MAX, PRESENTATION_MAX, PRATIQUE_MAX, POINT_MAX = 120, 120, 1000, 160, 200
ETAPE_MAX = {"titre": 80, "phrase": 160, "horaire": 40}
EQUIPE_MAX = 20
# Le champ en compte 120 : la marge reçoit le numéro des homonymes
RACINE_MAX = 110
# Rang que prennent les épreuves conservées le temps d'être réordonnées
RANG_PROVISOIRE = 1000
REFUS = {"tournois_tournoi_slug_key": "nom : adresse prise au même instant, recommencer"}
# Posés par la base sur une épreuve inscrite : les noms sont ceux de l'app « inscriptions », jamais importée ici
REFUS_EPREUVES = {
    "inscriptions_places": "places : moins de places que d'inscrits",
    "inscriptions_epreuve_occupee": "epreuves : des participants sont déjà inscrits",
}
# Les textes facultatifs en deux langues et leur longueur
PAIRES = {
    "presentation": PRESENTATION_MAX,
    "accueil": PRATIQUE_MAX,
    "materiel": PRATIQUE_MAX,
    "spectateurs": PRATIQUE_MAX,
}
# Posé par la base : le nom est celui de l'app « matchs », jamais importée ici
REFUS_FIN = {"tournois_matchs_restants": "statut : des matchs restent à jouer"}
Statut = Tournoi.Statut
# Les statuts qui peuvent suivre chacun, retours compris
SUITES: dict[str, tuple[str, ...]] = {
    Statut.BROUILLON: (Statut.A_VENIR,),
    Statut.A_VENIR: (Statut.BROUILLON, Statut.INSCRIPTIONS_OUVERTES, Statut.EN_COURS, Statut.ANNULE),
    Statut.INSCRIPTIONS_OUVERTES: (Statut.A_VENIR, Statut.EN_COURS, Statut.ANNULE),
    Statut.EN_COURS: (Statut.A_VENIR, Statut.INSCRIPTIONS_OUVERTES, Statut.TERMINE, Statut.ANNULE),
    Statut.TERMINE: (Statut.EN_COURS,),
    Statut.ANNULE: (Statut.A_VENIR, Statut.INSCRIPTIONS_OUVERTES, Statut.EN_COURS),
}


class TournoiRefuse(ValueError):
    """Message affichable, préfixé du champ."""


@dataclass(frozen=True, kw_only=True)
class DonneesEpreuve:
    jeu: Jeu
    participants: str = "joueurs"
    titulaires: int | None = None
    remplacants: int = 0
    places: int | None = None


@dataclass(frozen=True, kw_only=True)
class DonneesEtape:
    titre_fr: str
    phrase_fr: str
    titre_en: str = ""
    phrase_en: str = ""
    horaire_fr: str = ""
    horaire_en: str = ""


@dataclass(frozen=True, kw_only=True)
class DonneesTournoi:
    """Sans statut ni annulation : création en brouillon, une réécriture ne les touche pas."""

    nom_fr: str
    debut: date
    fin: date
    epreuves: Sequence[DonneesEpreuve]
    nom_en: str = ""
    # Lu à la création seulement ; vide : tiré du nom
    slug: str = ""
    heure: time | None = None
    en_ligne: bool = False
    lieu_accueil: Lieu | None = None
    lieu_fr: str = ""
    lieu_en: str = ""
    departement: str = ""
    communaute: Communaute | None = None
    officiel: bool = True
    homologue: bool = False
    categorie: str = "open"
    ouverture_inscriptions: date | None = None
    cloture_inscriptions: datetime | None = None
    age_minimum: int = AGE_MINIMUM
    participation: int = 0
    presentation_fr: str = ""
    presentation_en: str = ""
    accueil_fr: str = ""
    accueil_en: str = ""
    materiel_fr: str = ""
    materiel_en: str = ""
    spectateurs_fr: str = ""
    spectateurs_en: str = ""
    etapes: Sequence[DonneesEtape] = ()
    # {"fr", "en"}
    points_reglement: Sequence[Mapping[str, str]] = ()
    reglement: Document | None = None
    image: Image | None = None
    # Code souhaité du lien court ; None, pris ou mal formé : tiré au sort
    code: str | None = None


def _texte(champ: str, valeur: str, maximum: int, *, obligatoire: bool = False) -> str:
    valeur = valeur.strip()
    if obligatoire and not valeur:
        raise TournoiRefuse(f"{champ} : obligatoire")
    if len(valeur) > maximum:
        raise TournoiRefuse(f"{champ} : {maximum} caractères au plus")
    try:
        verifier_sans_balise(valeur)
    except ArticleRefuse as refus:
        raise TournoiRefuse(f"{champ} : {refus}") from refus
    return valeur


def _paire(champ: str, francais: str, anglais: str, maximum: int) -> tuple[str, str]:
    """Texte facultatif : l'anglais n'existe pas sans le français."""
    francais, anglais = _texte(f"{champ}_fr", francais, maximum), _texte(f"{champ}_en", anglais, maximum)
    if anglais and not francais:
        raise TournoiRefuse(f"{champ}_en : sans texte français")
    return francais, anglais


def _lieu(donnees: DonneesTournoi) -> dict[str, object]:
    """En ligne, rattaché à un lieu de l'annuaire ou texte libre : un texte donné en trop est refusé, pas effacé."""
    francais = _texte("lieu_fr", donnees.lieu_fr, LIEU_MAX)
    anglais = _texte("lieu_en", donnees.lieu_en, LIEU_MAX)
    departement = donnees.departement.strip()
    champs: dict[str, object] = {
        "en_ligne": donnees.en_ligne,
        "lieu_accueil": donnees.lieu_accueil,
        "lieu_fr": francais,
        "lieu_en": anglais,
        "departement": departement,
    }
    if donnees.en_ligne and donnees.lieu_accueil is not None:
        raise TournoiRefuse("lieu_accueil : aucun pour un tournoi en ligne")
    if donnees.en_ligne or donnees.lieu_accueil is not None:
        cas = "en ligne" if donnees.en_ligne else "rattaché à un lieu"
        for champ in ("lieu_fr", "lieu_en", "departement"):
            if champs[champ]:
                raise TournoiRefuse(f"{champ} : aucun pour un tournoi {cas}")
        return champs
    if not francais:
        raise TournoiRefuse("lieu_fr : obligatoire sans lieu de l'annuaire")
    if departement not in Departement.values:
        raise TournoiRefuse("departement : obligatoire et connu avec un texte de lieu")
    return champs


def _cloture(donnees: DonneesTournoi) -> datetime | None:
    cloture = donnees.cloture_inscriptions
    if cloture is None:
        return None
    if cloture.utcoffset() is None:
        raise TournoiRefuse("cloture_inscriptions : fuseau obligatoire")
    heure = donnees.heure or time(23, 59, 59)
    if cloture > datetime.combine(donnees.debut, heure, tzinfo=ZoneInfo(FUSEAU_DU_BENIN)):
        raise TournoiRefuse("cloture_inscriptions : au plus tard au début")
    return cloture


def _etapes(etapes: Sequence[DonneesEtape]) -> list[dict[str, str]]:
    if len(etapes) > ETAPES_MAX:
        raise TournoiRefuse(f"etapes : {ETAPES_MAX} au plus")
    valides = []
    for etape in etapes:
        champs: dict[str, str] = {}
        try:
            for nom, maximum in ETAPE_MAX.items():
                francais, anglais = getattr(etape, f"{nom}_fr"), getattr(etape, f"{nom}_en")
                champs[f"{nom}_fr"], champs[f"{nom}_en"] = _paire(nom, francais, anglais, maximum)
            for nom in ("titre_fr", "phrase_fr"):
                _texte(nom, champs[nom], ETAPE_MAX[nom.removesuffix("_fr")], obligatoire=True)
        except TournoiRefuse as refus:
            raise TournoiRefuse(f"etapes : {refus}") from refus
        valides.append(champs)
    return valides


def _points(points: object) -> list[dict[str, str]]:
    if not isinstance(points, list | tuple):
        raise TournoiRefuse("points_reglement : une liste est attendue")
    if len(points) > POINTS_MAX:
        raise TournoiRefuse(f"points_reglement : {POINTS_MAX} au plus")
    valides = []
    for point in points:
        if not (
            isinstance(point, Mapping)
            and set(point) == {"fr", "en"}
            and all(isinstance(texte, str) for texte in point.values())
        ):
            raise TournoiRefuse("points_reglement : chacun est un texte « fr » et un texte « en »")
        try:
            francais = _texte("fr", point["fr"], POINT_MAX, obligatoire=True)
            valides.append({"fr": francais, "en": _texte("en", point["en"], POINT_MAX)})
        except TournoiRefuse as refus:
            raise TournoiRefuse(f"points_reglement : {refus}") from refus
    return valides


def _champs(donnees: DonneesTournoi) -> dict[str, object]:
    """Les champs du tournoi, validés. Ni statut, ni annulation, ni adresse."""
    champs: dict[str, object] = {
        "nom_fr": _texte("nom_fr", donnees.nom_fr, NOM_MAX, obligatoire=True),
        "nom_en": _texte("nom_en", donnees.nom_en, NOM_MAX),
    }
    if donnees.fin < donnees.debut:
        raise TournoiRefuse("fin : avant le début")
    heure = donnees.heure
    if heure is not None and (heure.second or heure.microsecond or heure.tzinfo):
        raise TournoiRefuse("heure : sans secondes ni fuseau")
    champs |= _lieu(donnees)
    if donnees.officiel and donnees.homologue:
        raise TournoiRefuse("homologue : un tournoi officiel ne l'est pas")
    if donnees.categorie not in Categorie.values:
        raise TournoiRefuse("categorie : inconnue")
    if not AGE_MINIMUM <= donnees.age_minimum <= AGE_MAXIMUM:
        raise TournoiRefuse(f"age_minimum : de {AGE_MINIMUM} à {AGE_MAXIMUM} ans")
    if not 0 <= donnees.participation <= PARTICIPATION_MAX:
        raise TournoiRefuse(f"participation : de 0 à {PARTICIPATION_MAX}")
    champs["cloture_inscriptions"] = _cloture(donnees)
    for nom, maximum in PAIRES.items():
        francais, anglais = getattr(donnees, f"{nom}_fr"), getattr(donnees, f"{nom}_en")
        champs[f"{nom}_fr"], champs[f"{nom}_en"] = _paire(nom, francais, anglais, maximum)
    champs["points_reglement"] = _points(donnees.points_reglement)
    for nom in (
        "debut",
        "fin",
        "heure",
        "communaute",
        "officiel",
        "homologue",
        "categorie",
        "ouverture_inscriptions",
        "age_minimum",
        "participation",
        "reglement",
        "image",
    ):
        champs[nom] = getattr(donnees, nom)
    return champs


def _verifier_la_traduction(champs: dict[str, object], etapes: list[dict[str, str]]) -> None:
    """Un tournoi servi en anglais a l'anglais de chaque étape et de chaque point : aucune page à moitié traduite."""
    # Sans annulation : une phrase non traduite ne dispense de rien, elle disparaît quand le tournoi est rétabli
    if langue_du_tournoi(Tournoi(**champs), "en") != "en":
        return
    for etape in etapes:
        if any(etape[f"{nom}_fr"] and not etape[f"{nom}_en"] for nom in ETAPE_MAX):
            raise TournoiRefuse("etapes : chaque texte français demande son anglais")
    points = champs["points_reglement"]
    assert isinstance(points, list)  # noqa: S101 (pour le typage)
    if not all(point["en"] for point in points):
        raise TournoiRefuse("points_reglement : chaque point demande son anglais")


def _epreuves(epreuves: Sequence[DonneesEpreuve]) -> None:
    if not epreuves:
        raise TournoiRefuse("epreuves : au moins une")
    if len({epreuve.jeu.pk for epreuve in epreuves}) != len(epreuves):
        raise TournoiRefuse("epreuves : le même jeu deux fois")
    for epreuve in epreuves:
        if epreuve.participants not in Participants.values:
            raise TournoiRefuse("epreuves : participants inconnus")
        if epreuve.participants == Participants.TEAMS:
            if epreuve.titulaires is None or not 1 <= epreuve.titulaires <= EQUIPE_MAX:
                raise TournoiRefuse(f"epreuves : de 1 à {EQUIPE_MAX} titulaires par team")
            if not 0 <= epreuve.remplacants <= EQUIPE_MAX:
                raise TournoiRefuse(f"epreuves : {EQUIPE_MAX} remplaçants au plus par team")
        elif epreuve.titulaires is not None or epreuve.remplacants:
            raise TournoiRefuse("epreuves : ni titulaires ni remplaçants entre joueurs")
        if epreuve.places is not None and not PLACES_MIN <= epreuve.places <= PLACES_MAX:
            raise TournoiRefuse(f"epreuves : de {PLACES_MIN} à {PLACES_MAX} places")


def _slug_libre(texte: str) -> str:
    # Coupée après slugify, qui peut allonger un texte
    racine = slugify(texte)[:RACINE_MAX].rstrip("-") or "tournoi"
    slug, numero = racine, 1
    while Tournoi.objects.filter(slug=slug).exists():
        numero += 1
        slug = f"{racine}-{numero}"
    return slug


def _verrouiller(tournoi: Tournoi) -> None:
    """Relit la ligne et la réserve : sans cela, enregistrer un objet périmé recréerait un tournoi supprimé."""
    try:
        tournoi.refresh_from_db(from_queryset=Tournoi.objects.select_for_update())
    except Tournoi.DoesNotExist as absent:
        raise TournoiRefuse("tournoi : n'existe plus") from absent


def _lier(tournoi: Tournoi, code: str | None = None) -> None:
    """Crée les liens courts qui manquent : un tournoi n'en a jamais deux « t ». « b », son bracket, reprend le code."""
    cible = str(tournoi.pk)
    liens = Lien.objects.filter(prefixe=PREFIXE, cible=cible).order_by("pk")
    if not liens.exists():
        creer_lien_court(PREFIXE, cible, None if code is None else code_souhaite(code))
    creer_lien(PREFIXE_BRACKET, cible, liens.values_list("code", flat=True)[0])


def _ecrire_les_epreuves(tournoi: Tournoi, epreuves: Sequence[DonneesEpreuve]) -> None:
    """Chaque épreuve se retrouve par son jeu et garde sa ligne : les inscriptions en dépendent."""
    lignes = {ligne.jeu_id: ligne for ligne in TournoiJeu.objects.filter(tournoi=tournoi)}
    jeux = {epreuve.jeu.pk for epreuve in epreuves}
    try:
        TournoiJeu.objects.filter(pk__in=[ligne.pk for jeu, ligne in lignes.items() if jeu not in jeux]).delete()
    except ProtectedError as protegee:
        raise TournoiRefuse("epreuves : un jeu retiré a des inscriptions") from protegee
    # L'unicité du rang n'est pas différable : les lignes gardées s'écartent avant d'être réordonnées
    TournoiJeu.objects.filter(tournoi=tournoi).update(ordre=F("ordre") + RANG_PROVISOIRE)
    gardees: list[TournoiJeu] = []
    nouvelles: list[TournoiJeu] = []
    for ordre, epreuve in enumerate(epreuves, start=1):
        ligne = lignes.get(epreuve.jeu.pk) or TournoiJeu(tournoi=tournoi, jeu=epreuve.jeu)
        ligne.ordre, ligne.participants = ordre, epreuve.participants
        ligne.titulaires, ligne.remplacants, ligne.places = epreuve.titulaires, epreuve.remplacants, epreuve.places
        (nouvelles if ligne.pk is None else gardees).append(ligne)
    try:
        TournoiJeu.objects.bulk_update(gardees, ["ordre", "participants", "titulaires", "remplacants", "places"])
    except IntegrityError as erreur:
        raise TournoiRefuse(motif_du_refus(erreur, REFUS_EPREUVES)) from erreur
    TournoiJeu.objects.bulk_create(nouvelles)


def _oublier_les_prechargements(tournoi: Tournoi) -> None:
    """Un préchargement antérieur répondrait avec les anciennes lignes."""
    prechargements = getattr(tournoi, "_prefetched_objects_cache", {})
    for nom in ("liaisons", "jeux", "etapes"):
        prechargements.pop(nom, None)


@transaction.atomic
def enregistrer_tournoi(donnees: DonneesTournoi, tournoi: Tournoi | None = None) -> Tournoi:
    """Crée ou remplace un tournoi, ses épreuves et ses étapes. Son adresse est fixée à la création."""
    champs = _champs(donnees)
    etapes = _etapes(donnees.etapes)
    _verifier_la_traduction(champs, etapes)
    _epreuves(donnees.epreuves)

    if tournoi is None:
        tournoi = Tournoi(slug=_slug_libre(donnees.slug.strip() or donnees.nom_fr.strip()))
    else:
        _verrouiller(tournoi)
    for nom, valeur in champs.items():
        setattr(tournoi, nom, valeur)
    try:
        tournoi.save()
    except IntegrityError as erreur:
        raise TournoiRefuse(motif_du_refus(erreur, REFUS)) from erreur

    _ecrire_les_epreuves(tournoi, donnees.epreuves)
    EtapeDuDeroule.objects.filter(tournoi=tournoi).delete()
    EtapeDuDeroule.objects.bulk_create(
        EtapeDuDeroule(tournoi=tournoi, ordre=ordre, **etape) for ordre, etape in enumerate(etapes, start=1)
    )
    _oublier_les_prechargements(tournoi)
    _lier(tournoi, donnees.code)
    return tournoi


@transaction.atomic
def changer_statut(tournoi: Tournoi, statut: str, *, annulation_fr: str = "", annulation_en: str = "") -> Tournoi:
    """Suit l'ordre des statuts ; la phrase d'un annulé est remplacée, elle s'efface en quittant ce statut."""
    if statut not in Tournoi.Statut.values:
        raise TournoiRefuse("statut : inconnu")
    francais, anglais = _paire("annulation", annulation_fr, annulation_en, PRATIQUE_MAX)
    if statut != Tournoi.Statut.ANNULE and francais:
        raise TournoiRefuse("annulation : réservée à un tournoi annulé")
    _verrouiller(tournoi)
    if statut != tournoi.statut and statut not in SUITES[tournoi.statut]:
        raise TournoiRefuse(f"statut : de « {tournoi.statut} » à « {statut} » n'est pas permis")
    # En quittant « terminé » aussi : un tournoi fini avant ce champ garde sa trace
    if Statut.TERMINE in (tournoi.statut, statut) and tournoi.termine_le is None:
        tournoi.termine_le = timezone.now()
    tournoi.statut, tournoi.annulation_fr, tournoi.annulation_en = statut, francais, anglais
    try:
        with transaction.atomic():
            tournoi.save(update_fields=["statut", "annulation_fr", "annulation_en", "termine_le"])
    except IntegrityError as erreur:
        raise TournoiRefuse(motif_du_refus(erreur, REFUS_FIN)) from erreur
    _lier(tournoi)
    return tournoi


@transaction.atomic
def supprimer_brouillon(tournoi: Tournoi) -> None:
    """Un brouillon se supprime, avec ses épreuves et ses étapes ; tout autre tournoi est public et reste."""
    _verrouiller(tournoi)
    if tournoi.statut != Tournoi.Statut.BROUILLON:
        raise TournoiRefuse("statut : seul un brouillon se supprime")
    try:
        tournoi.delete()
    except ProtectedError as protege:
        raise TournoiRefuse("epreuves : ce tournoi a des inscriptions") from protege
