"""Des lignes au moteur et retour. Tout s'appelle sous les verrous pris par les services.

Les matchs s'écrivent ligne à ligne : des caches suivent leurs signaux.
"""

from collections.abc import Mapping, Sequence

from django.db.models import Max
from django.utils import timezone

from apps.matchs import lecture
from apps.matchs.models import Match, Phase
from apps.matchs.moteur import Issue, MatchPrevu, Reglage, Resolution, generer, resoudre
from apps.tournois.models import TournoiJeu

# Ce qu'un changement augmente de version
SUIVIS = ("camp_a_id", "camp_b_id", "etat", "score_a", "score_b", "forfait", "vainqueur", "d_office")
# Ce que le moteur décide d'une place, hors camps
TRACE = (
    "tableau",
    "groupe",
    "tour",
    "position",
    "journee",
    "manches",
    "conditionnel",
    "origine_a_genre",
    "origine_a_valeur",
    "origine_b_genre",
    "origine_b_valeur",
)


def reglage(phase: Phase) -> Reglage:
    return Reglage(
        format=phase.format,
        manches=phase.manches,
        manches_finale=phase.manches_finale,
        petite_finale=phase.petite_finale,
        poules=phase.poules,
        qualifies=phase.qualifies,
        aller_retour=phase.aller_retour,
    )


def lignes(phase: Phase) -> list[Match]:
    """Réservées, dans l'ordre des clés : une source précède toujours les matchs qu'elle alimente."""
    return list(Match.objects.select_for_update().filter(phase=phase).order_by("cle"))


def commence(match: Match) -> bool:
    """Joué ou en train de l'être : l'effacer demande un accord."""
    if match.etat == Match.Etat.EN_DIRECT:
        return True
    a_un_resultat = match.score_a is not None or match.forfait != ""
    return match.etat in (Match.Etat.TERMINE, Match.Etat.ANNULE) and a_un_resultat and not match.d_office


def commences(epreuve: TournoiJeu) -> bool:
    return any(commence(match) for match in Match.objects.filter(phase__epreuve=epreuve))


def tirer_phase(
    epreuve: TournoiJeu, phase: Phase, participants: Sequence[int], origines: Mapping[int, int] | None
) -> None:
    poser(epreuve, phase, generer(participants, reglage(phase), origines))
    phase.tiree_le = timezone.now()
    phase.save(update_fields=["tiree_le"])


def poser(epreuve: TournoiJeu, phase: Phase, prevus: Sequence[MatchPrevu]) -> None:
    """Met les places de la phase au tracé prévu. Une place gardée, reconnue à sa clé, garde son numéro."""
    gardees = {match.cle: match for match in lignes(phase)}
    dernier = Match.objects.filter(tournoi=epreuve.tournoi_id).aggregate(Max("numero"))["numero__max"] or 0
    for place in sorted(prevus, key=lambda p: p.cle):
        match = gardees.pop(place.cle, None)
        if match is None:
            dernier += 1
            match = Match(phase=phase, tournoi_id=epreuve.tournoi_id, numero=dernier, cle=place.cle)
        trace = (
            place.tableau,
            place.groupe,
            place.tour,
            place.position,
            place.journee,
            place.manches,
            place.conditionnel,
            place.a.genre,
            place.a.valeur,
            place.b.genre,
            place.b.valeur,
        )
        if match.pk is None or trace != tuple(getattr(match, champ) for champ in TRACE):
            for champ, valeur in zip(TRACE, trace, strict=True):
                setattr(match, champ, valeur)
            match.save()
    for match in gardees.values():
        match.delete()


def vider(phase: Phase) -> None:
    """Supprime les matchs et les tirages au sort d'une phase, qui redevient à tirer."""
    Match.objects.filter(phase=phase).delete()
    phase.tirages.all().delete()
    phase.tiree_le, phase.etat = None, Phase.Etat.A_TIRER
    phase.save(update_fields=["tiree_le", "etat"])


def _camps(resolution: Resolution, cle: int) -> tuple[int | None, int | None]:
    a, b = (camp.valeur if camp.genre == "participant" else None for camp in resolution.camps[cle])
    return a, b


def avancer(phase: Phase) -> None:
    """Fait avancer les camps d'une phase tirée et arrête son état."""
    matchs = lignes(phase)
    prevus = [lecture.prevu(match) for match in matchs]
    resolution = resoudre(prevus, {})
    for match in matchs:
        _ecrire(match, resolution, {})
    phase.etat = Phase.Etat.EN_COURS if resolution.jouables else Phase.Etat.FINIE
    phase.save(update_fields=["etat"])


def _ecrire(match: Match, resolution: Resolution, issues: Mapping[int, Issue]) -> None:
    avant = tuple(getattr(match, champ) for champ in SUIVIS)
    match.camp_a_id, match.camp_b_id = _camps(resolution, match.cle)
    if match.cle in resolution.exemptes:
        match.etat = Match.Etat.EXEMPTE
    if tuple(getattr(match, champ) for champ in SUIVIS) != avant:
        match.version += 1
        match.save()


def recalculer(epreuve: TournoiJeu) -> None:
    for phase in Phase.objects.select_for_update().filter(epreuve=epreuve).order_by("ordre"):
        if phase.tiree_le is not None:
            avancer(phase)
