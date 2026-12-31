"""Seule porte d'écriture des matchs : tout est validé avant d'écrire.

Verrous toujours pris dans cet ordre : tournoi, épreuve, puis phases et matchs. Celui du tournoi sérialise tout. Un
objet reçu en argument est relu après eux.
"""

import random
import secrets
from collections.abc import Callable, Sequence
from dataclasses import dataclass
from datetime import datetime
from functools import partial

from django.db import IntegrityError, transaction
from django.utils import timezone

from apps.actualites.blocs import ArticleRefuse, verifier_sans_balise
from apps.images.models import Image
from apps.images.services import ImageRefusee
from apps.inscriptions.models import Inscription
from apps.inscriptions.nombres import COMPTEES
from apps.joueurs.services import motif_du_refus
from apps.matchs import calcul, captures, lecture
from apps.matchs.models import ClassementFinal, Correction, Disqualification, Manche, Match, Phase, TirageAuSort
from apps.matchs.moteur import Issue, Reglage, verifier_enchainement, verifier_score
from apps.matchs.moteur.resolution import cote_vainqueur
from apps.tournois.models import Tournoi, TournoiJeu

Statut = Tournoi.Statut
# Les statuts du tournoi qui admettent un tirage
TIRABLES = (Statut.A_VENIR, Statut.INSCRIPTIONS_OUVERTES, Statut.EN_COURS)
NOM_MAX = 40
SCORE_DE_MANCHE_MAX = 32767
MOTIF_MAX = 300
ROUVRIR = "statut : rouvrir d'abord le tournoi"
# Posé par la base quand un match reviendrait à jouer
REFUS = {"matchs_tournoi_termine": ROUVRIR}


class SaisieRefusee(ValueError):
    """Message affichable, préfixé du champ ; rien n'est écrit."""


class SaisieConcurrente(SaisieRefusee):
    def __init__(self, match: Match) -> None:
        super().__init__("version : ce match a changé depuis sa lecture")
        self.match = match


class SuitesCommencees(SaisieRefusee):
    def __init__(self, matchs: list[Match]) -> None:
        super().__init__("suites : des matchs qui en dépendent ont commencé")
        self.matchs = matchs


@dataclass(frozen=True, kw_only=True)
class DonneesPhase:
    format: str
    manches: int
    manches_finale: int | None = None
    petite_finale: bool = False
    poules: int = 1
    qualifies: int = 0
    aller_retour: bool = False


@dataclass(frozen=True, kw_only=True)
class DonneesManche:
    vainqueur: str
    score_a: int | None = None
    score_b: int | None = None
    personnage_a: str = ""
    personnage_b: str = ""


@dataclass(frozen=True, kw_only=True)
class DonneesScore:
    """Tout le résultat : ce qui n'y est pas est effacé, capture et manches comprises."""

    a: int | None = None
    b: int | None = None
    forfait: str = ""
    manches: Sequence[DonneesManche] = ()
    capture: Image | None = None
    capture_publique: bool = False


def _verrouiller(epreuve_pk: int) -> TournoiJeu:
    """L'épreuve relue après les verrous, avec son tournoi."""
    absente = "epreuve : n'existe plus"
    tournoi_pk = TournoiJeu.objects.filter(pk=epreuve_pk).values_list("tournoi_id", flat=True).first()
    tournoi = None if tournoi_pk is None else Tournoi.objects.select_for_update().filter(pk=tournoi_pk).first()
    if tournoi is None:
        raise SaisieRefusee(absente)
    epreuve = TournoiJeu.objects.select_for_update(no_key=True).filter(pk=epreuve_pk, tournoi=tournoi).first()
    if epreuve is None:
        raise SaisieRefusee(absente)
    epreuve.tournoi = tournoi
    return epreuve


def _verifier_l_enchainement(reglages: Sequence[Reglage], participants: int | None) -> None:
    try:
        verifier_enchainement(reglages, participants)
    except ValueError as refus:
        raise SaisieRefusee(f"phases : {refus}") from refus


def _finir(tournoi: Tournoi) -> None:
    """« En direct » : un match du tournoi l'est."""
    en_direct = Match.objects.filter(tournoi=tournoi, etat=Match.Etat.EN_DIRECT).exists()
    if tournoi.en_direct != en_direct:
        tournoi.en_direct = en_direct
        tournoi.save(update_fields=["en_direct"])


def _recalculer(epreuve: TournoiJeu, ecrire: Callable[[], None], *, effacer_suites: bool) -> dict[int, int]:
    """Écrit puis recalcule. Sans accord, rien ne reste si un match commencé devait s'effacer."""
    try:
        with transaction.atomic():
            ecrire()
            effaces = calcul.recalculer(epreuve)
            refuse = bool(effaces) and not effacer_suites
            transaction.set_rollback(refuse)
    except IntegrityError as erreur:
        raise SaisieRefusee(motif_du_refus(erreur, REFUS)) from erreur
    if refuse:
        raise SuitesCommencees(list(Match.objects.filter(pk__in=effaces).order_by("numero")))
    if epreuve.tournoi.statut == Statut.TERMINE and epreuve.phases.exclude(etat=Phase.Etat.FINIE).exists():
        raise SaisieRefusee(ROUVRIR)
    return effaces


@transaction.atomic
def configurer(epreuve: TournoiJeu, phases: Sequence[DonneesPhase]) -> list[Phase]:
    """Remplace toutes les phases d'une épreuve non tirée ; une liste vide les retire."""
    epreuve = _verrouiller(epreuve.pk)
    if epreuve.tirage_le is not None:
        raise SaisieRefusee("epreuve : le tirage est fait")
    if epreuve.tournoi.statut in (Statut.TERMINE, Statut.ANNULE):
        raise SaisieRefusee("phases : le statut du tournoi ne le permet pas")
    reglages = [Reglage(**vars(donnees)) for donnees in phases]
    if reglages:
        _verifier_l_enchainement(reglages, None)
    Phase.objects.filter(epreuve=epreuve).delete()
    return [
        Phase.objects.create(epreuve=epreuve, ordre=ordre, **vars(donnees))
        for ordre, donnees in enumerate(phases, start=1)
    ]


def _ordre_des_tetes(epreuve: TournoiJeu, graine: int | None) -> list[int]:
    """Les têtes de série, puis les autres mélangés."""
    comptees = Inscription.objects.filter(epreuve=epreuve, etat__in=COMPTEES).order_by("pk")
    tetes, autres = [], []
    for pk, tete in comptees.values_list("pk", "tete_de_serie"):
        if tete is None:
            autres.append(pk)
        else:
            tetes.append((tete, pk))
    hasard = random.Random(secrets.randbits(64) if graine is None else graine)  # noqa: S311
    hasard.shuffle(autres)
    return [pk for _, pk in sorted(tetes)] + autres


def _refuser_si_commence(epreuve: TournoiJeu) -> None:
    if calcul.commences(epreuve):
        raise SaisieRefusee("tirage : des matchs ont commencé")


@transaction.atomic
def tirer(epreuve: TournoiJeu, *, graine: int | None = None) -> None:
    """Tire la première phase ; les suivantes, quand la précédente finit. Refaisable tant que rien n'a commencé."""
    epreuve = _verrouiller(epreuve.pk)
    if epreuve.tournoi.statut not in TIRABLES:
        raise SaisieRefusee("tirage : le statut du tournoi ne le permet pas")
    phases = list(Phase.objects.filter(epreuve=epreuve).order_by("ordre"))
    if not phases:
        raise SaisieRefusee("phases : aucune phase configurée")
    _refuser_si_commence(epreuve)
    participants = _ordre_des_tetes(epreuve, graine)
    _verifier_l_enchainement([calcul.reglage(phase) for phase in phases], len(participants))

    premiere, *suivantes = phases
    for phase in suivantes:
        calcul.vider(phase)
    premiere.tirages.all().delete()
    # Aucune phase n'est plus finie : les disqualifications valent partout
    Disqualification.objects.filter(inscription__epreuve=epreuve).update(epargnees=[])
    calcul.tirer_phase(epreuve, premiere, participants, None)
    epreuve.tirage_le = timezone.now()
    epreuve.save(update_fields=["tirage_le"])
    calcul.recalculer(epreuve)
    _finir(epreuve.tournoi)


@transaction.atomic
def annuler_tirage(epreuve: TournoiJeu) -> None:
    """Efface les matchs, les tirages au sort et les disqualifications : les inscriptions se rouvrent."""
    epreuve = _verrouiller(epreuve.pk)
    if epreuve.tirage_le is None:
        raise SaisieRefusee("tirage : aucun tirage à annuler")
    _refuser_si_commence(epreuve)
    for phase in Phase.objects.filter(epreuve=epreuve):
        calcul.vider(phase)
    Disqualification.objects.filter(inscription__epreuve=epreuve).delete()
    ClassementFinal.objects.filter(epreuve=epreuve).delete()
    epreuve.tirage_le = None
    epreuve.save(update_fields=["tirage_le"])
    _finir(epreuve.tournoi)


def _reserver(match: Match) -> tuple[TournoiJeu, Match]:
    """Prend les verrous de l'épreuve du match, puis le relit."""
    absent = "match : n'existe plus"
    epreuve_pk = Match.objects.filter(pk=match.pk).values_list("phase__epreuve_id", flat=True).first()
    if epreuve_pk is None:
        raise SaisieRefusee(absent)
    epreuve = _verrouiller(epreuve_pk)
    lu = Match.objects.select_for_update(of=("self",)).select_related("phase", "tournoi").filter(pk=match.pk).first()
    if lu is None:
        raise SaisieRefusee(absent)
    return epreuve, lu


def _verifier_les_camps(match: Match) -> None:
    if match.etat == Match.Etat.EXEMPTE:
        raise SaisieRefusee("match : exempté, il ne se joue pas")
    if match.etat == Match.Etat.ANNULE:
        raise SaisieRefusee("match : annulé")
    if match.camp_a_id is None or match.camp_b_id is None:
        raise SaisieRefusee("match : les deux camps ne sont pas connus")


def _verifier_en_cours(tournoi: Tournoi) -> None:
    if tournoi.statut != Statut.EN_COURS:
        raise SaisieRefusee("statut : le tournoi n'est pas en cours")


def _texte(champ: str, valeur: str, maximum: int = NOM_MAX) -> str:
    valeur = valeur.strip()
    if len(valeur) > maximum:
        raise SaisieRefusee(f"{champ} : {maximum} caractères au plus")
    try:
        verifier_sans_balise(valeur)
    except ArticleRefuse as refus:
        raise SaisieRefusee(f"{champ} : {refus}") from refus
    return valeur


def _resultat(match: Match, score: DonneesScore) -> Issue:
    if score.forfait not in ("", "a", "b", "double"):
        raise SaisieRefusee("forfait : inconnu")
    if score.forfait:
        if score.a is not None or score.b is not None or score.manches:
            raise SaisieRefusee("forfait : sans score ni manche")
        return Issue(a=0, b=0, forfait=score.forfait)
    if score.a is None or score.b is None:
        raise SaisieRefusee("score : obligatoire sans forfait")
    try:
        verifier_score(score.a, score.b, match.manches, match.phase.format)
    except ValueError as refus:
        raise SaisieRefusee(f"score : {refus}") from refus
    return Issue(a=score.a, b=score.b)


def _manches(score: DonneesScore) -> list[Manche]:
    """Le détail facultatif ; donné, il doit dire le même score."""
    if not score.manches:
        return []
    vainqueurs = [manche.vainqueur for manche in score.manches]
    if any(vainqueur not in ("a", "b") for vainqueur in vainqueurs):
        raise SaisieRefusee("manches : le vainqueur d'une manche est « a » ou « b »")
    if (vainqueurs.count("a"), vainqueurs.count("b")) != (score.a, score.b):
        raise SaisieRefusee("manches : le détail ne donne pas le score")
    lues = []
    for ordre, manche in enumerate(score.manches, start=1):
        points = (manche.score_a, manche.score_b)
        if any(point is not None and not 0 <= point <= SCORE_DE_MANCHE_MAX for point in points):
            raise SaisieRefusee(f"manches : un score de manche de 0 à {SCORE_DE_MANCHE_MAX}")
        gagnant, perdant = points if manche.vainqueur == "a" else points[::-1]
        if gagnant is not None and perdant is not None and gagnant <= perdant:
            raise SaisieRefusee("manches : un score de manche contredit son vainqueur")
        lues.append(
            Manche(
                ordre=ordre,
                vainqueur=manche.vainqueur,
                score_a=manche.score_a,
                score_b=manche.score_b,
                personnage_a=_texte("personnage", manche.personnage_a),
                personnage_b=_texte("personnage", manche.personnage_b),
            )
        )
    return lues


def _resultat_ecrit(match: Match) -> dict[str, object]:
    """Le résultat tel qu'il est écrit, pour la trace d'une correction."""
    champs = ("vainqueur", "score_a", "score_b", "personnage_a", "personnage_b")
    return {
        "score_a": match.score_a,
        "score_b": match.score_b,
        "forfait": match.forfait,
        "vainqueur": match.vainqueur,
        "manches": list(match.manches_jouees.order_by("ordre").values(*champs)),
    }


def _a_une_copie_publique(capture: Image | None) -> bool:
    """Seule question de la saisie au stockage, posée avant tout verrou : un stockage muet ne retient pas le tournoi.

    La réponse ne vieillit pas dans le mauvais sens : une image déjà reçue ne gagne une copie que par la publication
    d'un match qui la tient, ce que `_capture` relit en base sous les verrous.
    """
    image = None if capture is None else Image.objects.filter(pk=capture.pk).first()
    return image is not None and captures.a_une_copie(image)


def _capture(match: Match, score: DonneesScore, a_une_copie: bool) -> Image | None:
    if score.capture is None:
        if score.capture_publique:
            raise SaisieRefusee("capture_publique : sans capture")
        return None
    # Relue : une publication précédente a pu changer son dossier
    image = Image.objects.filter(pk=score.capture.pk).first()
    if image is None:
        raise SaisieRefusee("capture : n'existe plus")
    if Match.objects.exclude(pk=match.pk).filter(capture=image).exists():
        raise SaisieRefusee("capture : déjà celle d'un autre match")
    # La copie publiée de ce match est la seule admise : une autre image publiée sert peut-être ailleurs
    publiee_ici = match.capture_publique and match.capture_id == image.pk
    if a_une_copie and not publiee_ici:
        raise SaisieRefusee("capture : à envoyer par envoyer_capture")
    if score.capture_publique and not captures.montrable(match):
        raise SaisieRefusee("capture_publique : un des participants n'est pas affichable")
    return image


def envoyer_capture(contenu: bytes) -> Image:
    """La seule entrée de `DonneesScore.capture` : rien de public tant que la publication n'est pas acceptée."""
    try:
        return captures.envoyer(contenu)
    except ImageRefusee as refus:
        raise SaisieRefusee(f"capture : {refus}") from refus


@transaction.atomic
def planifier(match: Match, *, horaire: datetime | None, poste: str = "") -> Match:
    """Pose ou efface l'horaire et le poste d'un match."""
    epreuve, lu = _reserver(match)
    if epreuve.tournoi.statut == Statut.ANNULE:
        raise SaisieRefusee("match : le tournoi est annulé")
    if lu.etat == Match.Etat.EXEMPTE:
        raise SaisieRefusee("match : exempté, il ne se joue pas")
    if horaire is not None and horaire.utcoffset() is None:
        raise SaisieRefusee("horaire : fuseau obligatoire")
    lu.horaire, lu.poste = horaire, _texte("poste", poste)
    lu.save(update_fields=["horaire", "poste"])
    return lu


@transaction.atomic
def mettre_en_direct(match: Match, en_direct: bool = True) -> Match:
    """Posé à la main ; le score y met fin. Il se retire quel que soit le statut du tournoi."""
    epreuve, lu = _reserver(match)
    if en_direct:
        _verifier_en_cours(epreuve.tournoi)
    _verifier_les_camps(lu)
    if lu.etat == Match.Etat.TERMINE:
        raise SaisieRefusee("match : déjà terminé")
    etat = Match.Etat.EN_DIRECT if en_direct else Match.Etat.A_VENIR
    if lu.etat != etat:
        if en_direct:
            calcul.faire_commencer(lu)
        lu.etat = etat
        lu.save(update_fields=["etat"])
    _finir(epreuve.tournoi)
    return lu


@transaction.atomic
def saisir(match: Match, score: DonneesScore, *, version: int, effacer_suites: bool = False, motif: str = "") -> Match:
    """Écrit un résultat et fait avancer les camps. `version` : celle du match tel qu'il a été lu.

    Sur un match terminé, c'est une correction : ce qui a commencé en aval ne s'efface qu'avec `effacer_suites`, et le
    `motif` est obligatoire après la fin du tournoi.
    """
    a_une_copie = _a_une_copie_publique(score.capture)
    epreuve, lu = _reserver(match)
    if version != lu.version:
        raise SaisieConcurrente(lu)
    correction = lu.etat == Match.Etat.TERMINE
    fini = epreuve.tournoi.statut == Statut.TERMINE
    # Rouvert, un tournoi reste publié : toute correction garde son motif et sa date
    apres_la_fin = correction and (fini or epreuve.tournoi.termine_le is not None)
    if not (correction and fini):
        _verifier_en_cours(epreuve.tournoi)
    _verifier_les_camps(lu)
    if lu.d_office:
        raise SaisieRefusee("match : résultat d'office")
    motif = _texte("motif", motif, MOTIF_MAX)
    if apres_la_fin and not motif:
        raise SaisieRefusee("motif : obligatoire après la fin du tournoi")
    issue = _resultat(lu, score)
    manches = _manches(score)
    image = _capture(lu, score, a_une_copie)
    avant = _resultat_ecrit(lu)
    change = (lu.score_a, lu.score_b, lu.forfait) != (score.a, score.b, score.forfait)

    def ecrire() -> None:
        if not calcul.commence(lu):
            calcul.faire_commencer(lu)
        lu.etat, lu.score_a, lu.score_b, lu.forfait = Match.Etat.TERMINE, score.a, score.b, score.forfait
        lu.vainqueur, lu.d_office = cote_vainqueur(issue), False
        lu.version += 1
        if correction:
            lu.corrige_le = timezone.now()
        lu.save()
        lu.manches_jouees.all().delete()
        for manche in manches:
            manche.match = lu
            manche.save()
        # Le sort a départagé une autre table
        if change and lu.groupe is not None:
            TirageAuSort.objects.filter(phase=lu.phase, groupe=lu.groupe).delete()

    effaces = _recalculer(epreuve, ecrire, effacer_suites=effacer_suites)
    # La copie publique se fait une fois la saisie acquise : un refus ne laisse aucun fichier
    ecrit = Match.objects.select_related("phase", "tournoi", "capture").get(pk=lu.pk)
    captures.poser(ecrit, image, score.capture_publique)
    ecrit.save(update_fields=["capture", "capture_publique"])
    if score.capture_publique and not ecrit.capture_publique:
        # Aucun fichier public avant la validation, ni après une transaction annulée, celle de l'appelant comprise
        transaction.on_commit(partial(captures.publier_apres_validation, ecrit), robust=True)
    if correction:
        Correction.objects.create(match=ecrit, motif=motif, avant=avant, effaces=sorted(effaces.values()))
    if apres_la_fin:
        epreuve.tournoi.corrige_le = timezone.now()
        epreuve.tournoi.save(update_fields=["corrige_le"])
    _finir(epreuve.tournoi)
    return ecrit


@transaction.atomic
def retirer_capture(match: Match) -> None:
    """Supprime la copie publique de la capture ; l'original reste. Sans effet si rien n'est publié.

    Ne réserve que le match, pas le tournoi : ses appelants tiennent des joueurs ou des passages, que le verrou du
    tournoi croiserait. Le drapeau se lit après le verrou : une saisie en cours est attendue.
    """
    lu = Match.objects.select_for_update(of=("self",)).filter(pk=match.pk).first()
    if lu is None or not lu.capture_publique:
        return
    assert lu.capture is not None  # noqa: S101 (publiée, donc posée)
    captures.effacer_la_copie(lu.capture)
    lu.capture_publique = False
    lu.save(update_fields=["capture_publique"])


@transaction.atomic
def departager(phase: Phase, groupe: int, ordre: Sequence[Inscription]) -> None:
    """Enregistre le tirage au sort entre les ex æquo d'une poule, rangés du premier au dernier."""
    absente = "phase : n'existe plus"
    epreuve_pk = Phase.objects.filter(pk=phase.pk).values_list("epreuve_id", flat=True).first()
    if epreuve_pk is None:
        raise SaisieRefusee(absente)
    epreuve = _verrouiller(epreuve_pk)
    lue = Phase.objects.get(pk=phase.pk)
    if epreuve.tournoi.statut not in TIRABLES:
        raise SaisieRefusee("departage : le statut du tournoi ne le permet pas")
    poule = Match.objects.filter(phase=lue, groupe=groupe)
    if poule.filter(etat__in=(Match.Etat.A_VENIR, Match.Etat.EN_DIRECT)).exists():
        raise SaisieRefusee("departage : la poule n'est pas finie")
    ex_aequo = [
        ligne.participant for ligne in lecture.tables(lue).get(groupe, []) if ligne.a_departager or ligne.aleatoire
    ]
    if not ex_aequo:
        raise SaisieRefusee("departage : aucune égalité à départager")
    if sorted(inscription.pk for inscription in ordre) != sorted(ex_aequo):
        raise SaisieRefusee("ordre : exactement les ex æquo de la poule, chacun une fois")

    def ecrire() -> None:
        TirageAuSort.objects.filter(phase=lue, groupe=groupe).delete()
        for rang, inscription in enumerate(ordre, start=1):
            TirageAuSort.objects.create(phase=lue, groupe=groupe, inscription=inscription, rang=rang)

    _recalculer(epreuve, ecrire, effacer_suites=False)
    _finir(epreuve.tournoi)


def suites(match: Match) -> list[Match]:
    """Ce que `effacer_suites` pourrait effacer au plus."""
    return calcul.suites(Match.objects.select_related("phase").get(pk=match.pk))


@transaction.atomic
def disqualifier(inscription: Inscription) -> None:
    """Écarte un participant d'une épreuve tirée. L'inscription ne change pas ; les poules finies non plus."""
    epreuve_pk = Inscription.objects.filter(pk=inscription.pk).values_list("epreuve_id", flat=True).first()
    if epreuve_pk is None:
        raise SaisieRefusee("inscription : n'existe plus")
    epreuve = _verrouiller(epreuve_pk)
    lue = Inscription.objects.get(pk=inscription.pk)
    if epreuve.tournoi.statut not in TIRABLES:
        raise SaisieRefusee("disqualification : le statut du tournoi ne le permet pas")
    if epreuve.tirage_le is None:
        raise SaisieRefusee("epreuve : pas encore tirée")
    if lue.etat not in COMPTEES:
        raise SaisieRefusee("inscription : retirée")
    if Disqualification.objects.filter(inscription=lue).exists():
        raise SaisieRefusee("disqualification : déjà faite")

    def ecrire() -> None:
        # Une élimination rouverte par une correction applique le forfait : seules des poules se gardent telles quelles
        finies = epreuve.phases.filter(etat=Phase.Etat.FINIE, format__in=lecture.DE_POULES).values_list("pk", flat=True)
        Disqualification.objects.create(inscription=lue, epargnees=list(finies))

    _recalculer(epreuve, ecrire, effacer_suites=False)
    _finir(epreuve.tournoi)
