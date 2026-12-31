"""Seule porte d'écriture des matchs : tout est validé avant d'écrire.

Verrous toujours pris dans cet ordre : tournoi, épreuve, puis phases et matchs. Celui du tournoi sérialise tout. Un objet
reçu en argument est relu après.
"""

import random
import secrets
from collections.abc import Sequence
from dataclasses import dataclass

from django.db import transaction
from django.utils import timezone

from apps.inscriptions.models import Inscription
from apps.inscriptions.nombres import COMPTEES
from apps.matchs import calcul
from apps.matchs.models import Match, Phase
from apps.matchs.moteur import Reglage, verifier_enchainement
from apps.tournois.models import Tournoi, TournoiJeu

Statut = Tournoi.Statut
# Les statuts du tournoi qui admettent un tirage
TIRABLES = (Statut.A_VENIR, Statut.INSCRIPTIONS_OUVERTES, Statut.EN_COURS)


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


def _verrouiller(epreuve_pk: int) -> TournoiJeu:
    """L'épreuve relue après les verrous, avec son tournoi."""
    absente = "epreuve : n'existe plus"
    tournoi_pk = TournoiJeu.objects.filter(pk=epreuve_pk).values_list("tournoi_id", flat=True).first()
    tournoi = Tournoi.objects.select_for_update().filter(pk=tournoi_pk).first()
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


@transaction.atomic
def configurer(epreuve: TournoiJeu, phases: Sequence[DonneesPhase]) -> list[Phase]:
    """Remplace toutes les phases d'une épreuve non tirée."""
    epreuve = _verrouiller(epreuve.pk)
    if epreuve.tirage_le is not None:
        raise SaisieRefusee("epreuve : le tirage est fait")
    if epreuve.tournoi.statut in (Statut.TERMINE, Statut.ANNULE):
        raise SaisieRefusee("phases : le statut du tournoi ne le permet pas")
    reglages = [Reglage(**vars(donnees)) for donnees in phases]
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
    """Tire la première phase ; les suivantes se tirent quand la précédente finit. Refaisable tant que rien n'a commencé."""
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
    epreuve.tirage_le = None
    epreuve.save(update_fields=["tirage_le"])
    _finir(epreuve.tournoi)
