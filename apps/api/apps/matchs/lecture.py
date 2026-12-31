"""Lecture des matchs, pour les services et pour les pages. N'importe que Django, les modèles et le moteur.

Règle de visibilité non comprise : qui est montré se juge à la sérialisation.
"""

from dataclasses import replace

from django.db.models import QuerySet

from apps.matchs.models import ClassementFinal, Disqualification, Match, Phase, TirageAuSort
from apps.matchs.moteur import Issue, Ligne, MatchPrevu, Origine, Resolution, resoudre, table
from apps.tournois.models import TournoiJeu

DE_POULES = (Phase.Format.POULES, Phase.Format.CHAMPIONNAT)


def prevu(match: Match) -> MatchPrevu:
    """La ligne telle que le moteur la lit."""
    return MatchPrevu(
        cle=match.cle,
        tableau=match.tableau,
        groupe=match.groupe,
        tour=match.tour,
        position=match.position,
        journee=match.journee,
        manches=match.manches,
        a=Origine(match.origine_a_genre, match.origine_a_valeur),
        b=Origine(match.origine_b_genre, match.origine_b_valeur),
        conditionnel=match.conditionnel,
    )


def issue(match: Match) -> Issue | None:
    """Le résultat de la ligne ; un match annulé garde le sien, que le moteur ignore."""
    a_un_resultat = match.score_a is not None or match.forfait != ""
    if match.etat not in (Match.Etat.TERMINE, Match.Etat.ANNULE) or not a_un_resultat:
        return None
    return Issue(a=match.score_a or 0, b=match.score_b or 0, forfait=match.forfait)


def joues() -> QuerySet[Match]:
    """Les matchs réellement joués : ni forfait, ni exempté, ni annulé, hors tournois en brouillon ou annulés."""
    termines = Match.objects.filter(etat=Match.Etat.TERMINE, forfait="")
    return termines.exclude(tournoi__statut__in=("brouillon", "annule"))


def phases(epreuve: TournoiJeu) -> list[Phase]:
    return list(Phase.objects.filter(epreuve=epreuve).order_by("ordre"))


def classement(epreuve: TournoiJeu) -> list[ClassementFinal]:
    """Vide tant que le tournoi n'est pas « terminé »."""
    publie = ClassementFinal.objects.filter(epreuve=epreuve, epreuve__tournoi__statut="termine")
    return list(publie.select_related("inscription").order_by("de", "inscription_id"))


def exclus(phase: Phase) -> set[int]:
    """Les disqualifiés que la phase ignore : ceux qui l'ont été avant qu'elle finisse."""
    lignes = Disqualification.objects.filter(inscription__epreuve=phase.epreuve_id)
    return {pk for pk, epargnees in lignes.values_list("inscription_id", "epargnees") if phase.pk not in epargnees}


def tirages(phase: Phase) -> dict[int, dict[int, int]]:
    """Par poule, le rang tiré au sort de chaque ex æquo."""
    par_poule: dict[int, dict[int, int]] = {}
    for groupe, inscription, rang in TirageAuSort.objects.filter(phase=phase).values_list(
        "groupe", "inscription_id", "rang"
    ):
        par_poule.setdefault(groupe, {})[inscription] = rang
    return par_poule


def _matchs(phase: Phase) -> list[Match]:
    return list(Match.objects.filter(phase=phase).order_by("cle"))


def tables(phase: Phase) -> dict[int, list[Ligne]]:
    """La table de chaque poule d'une phase tirée ; vide pour une élimination."""
    if phase.tiree_le is None or phase.format not in DE_POULES:
        return {}
    matchs = _matchs(phase)
    prevus = [prevu(match) for match in matchs]
    issues = {match.cle: lu for match in matchs if (lu := issue(match)) is not None}
    sorts, hors_jeu = tirages(phase), exclus(phase)
    groupes = sorted({match.groupe for match in matchs if match.groupe is not None})
    return {groupe: table(prevus, issues, groupe, sorts.get(groupe, {}), hors_jeu) for groupe in groupes}


def resolution(phase: Phase) -> Resolution:
    """Camps, matchs exemptés, sans objet et à jouer d'une phase ; rien avant son tirage."""
    matchs = _matchs(phase) if phase.tiree_le is not None else []
    issues = {match.cle: lu for match in matchs if (lu := issue(match)) is not None}
    lue = resoudre([prevu(match) for match in matchs], issues)
    # Le moteur ignore les disqualifiés : les matchs annulés ne sont plus à jouer
    jouables = lue.jouables - {match.cle for match in matchs if match.etat == Match.Etat.ANNULE}
    return replace(lue, jouables=jouables, finie=not jouables)
