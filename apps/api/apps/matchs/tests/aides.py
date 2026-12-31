"""Épreuves prêtes et matchs retrouvés, pour les tests des services."""

from typing import Any

from apps.inscriptions.models import Inscription
from apps.matchs.models import Match, Phase
from apps.matchs.services import DonneesPhase, configurer, tirer
from apps.matchs.tests.fabriques import creer_epreuve_inscrite
from apps.tournois.models import Tournoi, TournoiJeu

SIMPLE = DonneesPhase(format="simple", manches=3)
DOUBLE = DonneesPhase(format="double", manches=3)


def epreuve_tiree(
    n: int, *phases: DonneesPhase, statut: str = "en-cours", graine: int = 1
) -> tuple[TournoiJeu, list[Inscription]]:
    """Les inscriptions sont rendues dans l'ordre de leurs têtes de série, toutes posées."""
    epreuve, inscriptions = creer_epreuve_inscrite(n, statut=statut)
    for tete, inscription in enumerate(inscriptions, start=1):
        Inscription.objects.filter(pk=inscription.pk).update(tete_de_serie=tete)
    configurer(epreuve, phases or (SIMPLE,))
    tirer(epreuve, graine=graine)
    epreuve.refresh_from_db()
    return epreuve, inscriptions


def matchs(epreuve: TournoiJeu, ordre: int = 1) -> list[Match]:
    return list(Match.objects.filter(phase__epreuve=epreuve, phase__ordre=ordre).order_by("cle"))


def match(epreuve: TournoiJeu, cle: int, ordre: int = 1) -> Match:
    return Match.objects.get(phase__epreuve=epreuve, phase__ordre=ordre, cle=cle)


def phase(epreuve: TournoiJeu, ordre: int = 1) -> Phase:
    return Phase.objects.get(epreuve=epreuve, ordre=ordre)


def camps(match_: Match) -> tuple[int | None, int | None]:
    return match_.camp_a_id, match_.camp_b_id


def passer(tournoi: Tournoi, statut: str) -> None:
    """Sans le service : les tests posent le statut qu'ils veulent."""
    Tournoi.objects.filter(pk=tournoi.pk).update(statut=statut)


def releve() -> dict[str, list[Any]]:
    """Tout ce que les services des matchs écrivent."""
    from apps.matchs.models import ClassementFinal, Correction, Disqualification, Manche, TirageAuSort

    modeles = (Tournoi, TournoiJeu, Phase, Match, Manche, ClassementFinal, TirageAuSort, Disqualification, Correction)
    return {modele.__name__: list(modele.objects.order_by("pk").values()) for modele in modeles}
