"""Épreuves prêtes et matchs retrouvés, pour les tests des services."""

from typing import Any

from apps.inscriptions.models import Inscription
from apps.matchs.models import Match, Phase
from apps.matchs.services import DonneesPhase, DonneesScore, configurer, saisir, tirer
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


def saisir_score(match_: Match, a: int, b: int, **options: Any) -> Match:
    """Avec la version courante du match."""
    version = Match.objects.values_list("version", flat=True).get(pk=match_.pk)
    return saisir(match_, DonneesScore(a=a, b=b), version=version, **options)


def forfait(match_: Match, cote: str, **options: Any) -> Match:
    version = Match.objects.values_list("version", flat=True).get(pk=match_.pk)
    return saisir(match_, DonneesScore(forfait=cote), version=version, **options)


def gagner(epreuve: TournoiJeu, cle: int, cote: str = "a", ordre: int = 1, **options: Any) -> Match:
    """Victoire la plus large du camp « cote »."""
    joue = match(epreuve, cle, ordre)
    requis = joue.manches // 2 + 1
    return saisir_score(joue, requis if cote == "a" else 0, requis if cote == "b" else 0, **options)


def jouer_tout(epreuve: TournoiJeu, ordre: int = 1) -> None:
    """Le camp « a » gagne tant qu'un match de la phase a ses deux camps et attend."""
    while True:
        a_jouer = Match.objects.filter(
            phase__epreuve=epreuve,
            phase__ordre=ordre,
            etat__in=("a-venir", "en-direct"),
            camp_a__isnull=False,
            camp_b__isnull=False,
        ).order_by("cle")
        suivant = a_jouer.first()
        if suivant is None:
            return
        gagner(epreuve, suivant.cle, ordre=ordre)


def par_les_tetes(epreuve: TournoiJeu, inscriptions: list[Inscription], ordre: int = 1) -> None:
    """La meilleure tête de série gagne tant qu'un match de la phase attend : aucune égalité."""
    force = {inscription.pk: rang for rang, inscription in enumerate(inscriptions)}
    while True:
        suivant = (
            Match.objects.filter(
                phase__epreuve=epreuve,
                phase__ordre=ordre,
                etat="a-venir",
                camp_a__isnull=False,
                camp_b__isnull=False,
            )
            .order_by("cle")
            .first()
        )
        if suivant is None:
            return
        cote = "a" if force[suivant.camp_a_id or 0] < force[suivant.camp_b_id or 0] else "b"
        gagner(epreuve, suivant.cle, cote, ordre=ordre)


def gagner_entre(epreuve: TournoiJeu, gagnant: Inscription, perdant: Inscription, **options: Any) -> Match:
    """Le match de poule de la première phase qui oppose les deux."""
    camps_voulus = {gagnant.pk, perdant.pk}
    joue = next(m for m in matchs(epreuve) if {m.camp_a_id, m.camp_b_id} == camps_voulus)
    return gagner(epreuve, joue.cle, "a" if joue.camp_a_id == gagnant.pk else "b", **options)


def cycle(epreuve: TournoiJeu, un: Inscription, deux: Inscription, trois: Inscription) -> None:
    """Chacun bat le suivant au même score : seul le sort départage."""
    gagner_entre(epreuve, un, deux)
    gagner_entre(epreuve, deux, trois)
    gagner_entre(epreuve, trois, un)
