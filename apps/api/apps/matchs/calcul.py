"""Des lignes au moteur et retour. Tout s'appelle sous les verrous pris par les services.

Les matchs s'écrivent ligne à ligne : des caches suivent leurs signaux. Seule leur version, servie par aucune page, se
relève en une requête.
"""

from collections.abc import Collection, Mapping, Sequence
from dataclasses import dataclass

from django.db import models
from django.db.models import Max
from django.utils import timezone

from apps.matchs import captures, lecture
from apps.matchs.models import ClassementFinal, Match, Phase
from apps.matchs.moteur import (
    Issue,
    MatchPrevu,
    PhaseJouee,
    Reglage,
    Resolution,
    annules,
    classer,
    dependants,
    generer,
    qualifier,
    resoudre,
)
from apps.matchs.moteur.resolution import cote_vainqueur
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
    poser(epreuve, phase, generer(participants, reglage(phase), origines), {})
    phase.tiree_le = timezone.now()
    phase.save(update_fields=["tiree_le"])


def poser(epreuve: TournoiJeu, phase: Phase, prevus: Sequence[MatchPrevu], effaces: dict[int, int]) -> None:
    """Met les places de la phase au tracé prévu. Une place gardée, reconnue à sa clé, garde son numéro."""
    gardees = {match.cle: match for match in lignes(phase)}
    dernier = Match.objects.filter(tournoi=epreuve.tournoi_id).aggregate(Max("numero"))["numero__max"] or 0
    for place in sorted(prevus, key=lambda p: p.cle):
        match = gardees.pop(place.cle, None)
        if match is None:
            dernier += 1
            match = Match(phase=phase, tournoi_id=epreuve.tournoi_id, numero=dernier, cle=place.cle)
            # Ses participants connus sont posés d'emblée : une place neuve reste en version 1
            match.camp_a_id, match.camp_b_id = (
                camp.valeur if camp.genre == "participant" else None for camp in (place.a, place.b)
            )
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
        _noter(match, effaces)
        captures.poser(match, None, False)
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


def _tient(resolution: Resolution, match: Match) -> bool:
    """Vrai si le résultat de la ligne vaut encore : le match se joue toujours, entre les mêmes."""
    return match.cle not in resolution.sans_objet and _camps(resolution, match.cle) == (
        match.camp_a_id,
        match.camp_b_id,
    )


@dataclass(frozen=True, kw_only=True)
class _Lecture:
    """Ce que donne une phase : les résultats qui valent, forfaits d'office compris."""

    resolution: Resolution
    issues: Mapping[int, Issue]
    # Saisis à la main : ceux qui existaient, et ceux qui valent encore
    saisis: frozenset[int]
    repris: frozenset[int]
    annulees: frozenset[int]


def _forfaits_d_office(resolution: Resolution, cles: Collection[int], exclus: Collection[int]) -> dict[int, Issue]:
    """Le disqualifié perd dès que ce camp est connu ; deux disqualifiés, double forfait."""
    forfaits = {}
    for cle in cles:
        a, b = (camp.valeur in exclus for camp in resolution.camps[cle])
        if a or b:
            forfaits[cle] = Issue(a=0, b=0, forfait="double" if a and b else "a" if a else "b")
    return forfaits


def _lire(matchs: Sequence[Match], exclus: Collection[int]) -> _Lecture:
    """Les résultats se reprennent des sources vers la suite : un camp qui change emporte tout ce qui en dépendait."""
    prevus = [lecture.prevu(match) for match in matchs]
    tenus = {m.cle: (m, lu) for m in matchs if (lu := lecture.issue(m)) is not None and not m.d_office}
    annulees = annules(prevus, {cle: lu for cle, (_, lu) in tenus.items()}, exclus)
    issues: dict[int, Issue] = {}
    repris: set[int] = set()
    while True:
        resolution = resoudre(prevus, issues)
        ajout = {cle: lu for cle, (m, lu) in tenus.items() if cle not in issues and _tient(resolution, m)}
        repris |= set(ajout)
        ajout = ajout or _forfaits_d_office(resolution, resolution.jouables - annulees, exclus)
        if not ajout:
            return _Lecture(
                resolution=resolution,
                issues=issues,
                saisis=frozenset(tenus),
                repris=frozenset(repris),
                annulees=frozenset(annulees),
            )
        issues |= ajout


def _noter(match: Match, effaces: dict[int, int]) -> None:
    """Retient, par clé primaire, le numéro d'un match commencé qu'on va effacer."""
    if commence(match):
        effaces[match.pk] = match.numero


def _effacer(match: Match) -> None:
    """Rend la ligne à jouer, sans l'enregistrer. Numéro, horaire et poste restent."""
    match.etat, match.score_a, match.score_b = Match.Etat.A_VENIR, None, None
    match.vainqueur, match.forfait, match.d_office = "", "", False
    match.manches_jouees.all().delete()
    captures.poser(match, None, False)


def _enregistrer(match: Match, avant: tuple[object, ...]) -> None:
    if tuple(getattr(match, champ) for champ in SUIVIS) != avant:
        match.version += 1
        match.save()


def avancer(phase: Phase, effaces: dict[int, int]) -> list[Match]:
    """Fait avancer les camps d'une phase tirée, arrête son état et rend ses lignes."""
    matchs = lignes(phase)
    lu = _lire(matchs, lecture.exclus(phase))
    for match in matchs:
        avant = tuple(getattr(match, champ) for champ in SUIVIS)
        # Un résultat ou un direct dont les camps ne sont plus les mêmes
        saisi_perdu = match.cle in lu.saisis and match.cle not in lu.repris
        direct_perdu = match.etat == Match.Etat.EN_DIRECT and not _tient(lu.resolution, match)
        office_perdu = match.d_office and match.cle not in lu.issues
        if saisi_perdu or direct_perdu or office_perdu:
            _noter(match, effaces)
            _effacer(match)
            # Le sort avait départagé une table qui n'existe plus
            if match.groupe is not None:
                phase.tirages.filter(groupe=match.groupe).delete()
        _ecrire(match, lu)
        _enregistrer(match, avant)
    _poser_l_etat(phase, bool(lu.resolution.jouables - lu.annulees))
    return matchs


def _poser_l_etat(phase: Phase, a_jouer: bool) -> None:
    """Finie : plus rien à jouer, et aucune égalité que seul le sort peut lever."""
    if a_jouer:
        phase.etat = Phase.Etat.EN_COURS
    elif any(ligne.a_departager for poule in lecture.tables(phase).values() for ligne in poule):
        phase.etat = Phase.Etat.A_DEPARTAGER
    else:
        phase.etat = Phase.Etat.FINIE
    phase.save(update_fields=["etat"])


def _ecrire(match: Match, lu: _Lecture) -> None:
    resolution, issues = lu.resolution, lu.issues
    match.camp_a_id, match.camp_b_id = _camps(resolution, match.cle)
    # Le second match de grande finale n'est inutile qu'une fois le premier tranché
    premier = match.origine_b_valeur
    if match.cle in resolution.sans_objet and (premier in issues or premier in resolution.exemptes):
        match.etat, match.camp_a_id, match.camp_b_id = Match.Etat.ANNULE, None, None
    elif match.cle in resolution.exemptes:
        match.etat = Match.Etat.EXEMPTE
    elif match.cle in lu.annulees:
        match.etat = Match.Etat.ANNULE
    elif match.cle in issues:
        match.etat, match.vainqueur = Match.Etat.TERMINE, cote_vainqueur(issues[match.cle])
        if match.cle not in lu.repris:
            match.forfait, match.d_office = issues[match.cle].forfait, True
    elif match.etat != Match.Etat.EN_DIRECT:
        match.etat = Match.Etat.A_VENIR


def faire_commencer(match: Match) -> None:
    """À appeler avant qu'un match commence : les matchs qui l'ont alimenté changent de version, et une correction
    préparée avant ce départ est refusée. Les phases précédentes l'alimentent par leurs qualifiés.
    """
    matchs = {m.cle: m for m in lignes(match.phase)}
    sources: set[int] = set()
    a_voir = [match.cle]
    while a_voir:
        suivi = matchs[a_voir.pop()]
        for genre, valeur in (
            (suivi.origine_a_genre, suivi.origine_a_valeur),
            (suivi.origine_b_genre, suivi.origine_b_valeur),
        ):
            if genre in ("vainqueur", "perdant") and valeur is not None and valeur not in sources:
                sources.add(valeur)
                a_voir.append(valeur)
    precedents = Match.objects.filter(
        phase__epreuve=match.phase.epreuve_id, phase__ordre__lt=match.phase.ordre, etat=Match.Etat.TERMINE
    )
    # En une requête, et sans signal : la version n'est servie par aucune page
    anciens = models.Q(pk__in=[matchs[cle].pk for cle in sources]) | models.Q(pk__in=precedents.values("pk"))
    Match.objects.filter(anciens).update(version=models.F("version") + 1)


def _qualifies(phase: Phase) -> tuple[list[int], dict[int, int]]:
    """Qualifiés d'une phase finie, dans l'ordre des têtes de série, et la poule de chacun."""
    par_poule = lecture.tables(phase)
    return qualifier([par_poule[groupe] for groupe in sorted(par_poule)], phase.qualifies)


def _tirer_la_suivante(epreuve: TournoiJeu, precedente: Phase, phase: Phase, effaces: dict[int, int]) -> list[int]:
    """Met la phase au tracé que donnent les qualifiés ; rien ne change s'ils sont les mêmes."""
    participants, origines = _qualifies(precedente)
    # Écarter les joueurs d'une même poule n'a de sens qu'après des poules
    poules = precedente.format == Phase.Format.POULES
    poser(epreuve, phase, generer(participants, reglage(phase), origines if poules else None), effaces)
    if phase.tiree_le is None:
        phase.tiree_le = timezone.now()
        phase.save(update_fields=["tiree_le"])
    return participants


def _suspendre(phase: Phase, effaces: dict[int, int]) -> None:
    """La phase précédente n'est plus finie : les places gardent leur numéro, sans participants connus."""
    for match in lignes(phase):
        _noter(match, effaces)
        match.version += 1
        exempte = match.etat == Match.Etat.EXEMPTE
        _effacer(match)
        if exempte:
            match.etat = Match.Etat.EXEMPTE
        match.camp_a_id, match.camp_b_id = None, None
        if match.origine_a_genre == "participant":
            match.origine_a_valeur = None
        if match.origine_b_genre == "participant":
            match.origine_b_valeur = None
        match.save()
    phase.tirages.all().delete()
    phase.tiree_le, phase.etat = None, Phase.Etat.A_TIRER
    phase.save(update_fields=["tiree_le", "etat"])


def recalculer(epreuve: TournoiJeu) -> dict[int, int]:
    """Chaque phase dans l'ordre, puis le classement final si toutes sont finies.

    Rend les matchs commencés qui ont dû être effacés : clé primaire et numéro.
    """
    effaces: dict[int, int] = {}
    jouees: list[PhaseJouee] = []
    precedente: Phase | None = None
    phases = list(Phase.objects.select_for_update().filter(epreuve=epreuve).order_by("ordre"))
    for phase in phases:
        qualifies: list[int] = []
        if precedente is not None and precedente.etat == Phase.Etat.FINIE:
            qualifies = _tirer_la_suivante(epreuve, precedente, phase, effaces)
        elif precedente is not None and phase.tiree_le is not None:
            _suspendre(phase, effaces)
        if phase.tiree_le is not None:
            jouees.append(_jouee(phase, avancer(phase, effaces), qualifies))
        precedente = phase
    finie = all(phase.etat == Phase.Etat.FINIE for phase in phases)
    _classer(epreuve, jouees if finie else [])
    return effaces


def _jouee(phase: Phase, matchs: Sequence[Match], qualifies: Sequence[int]) -> PhaseJouee:
    """La phase telle que le classement la lit. Sans match, ses participants sont les qualifiés."""
    participants = {
        valeur
        for match in matchs
        for genre, valeur in (
            (match.origine_a_genre, match.origine_a_valeur),
            (match.origine_b_genre, match.origine_b_valeur),
        )
        if genre == "participant" and valeur is not None
    }
    return PhaseJouee(
        reglage=reglage(phase),
        participants=sorted(participants) if matchs else qualifies,
        matchs=[lecture.prevu(match) for match in matchs],
        issues={match.cle: issue for match in matchs if (issue := lecture.issue(match)) is not None},
        tirages=lecture.tirages(phase),
        disqualifies=lecture.exclus(phase),
    )


def _classer(epreuve: TournoiJeu, phases: Sequence[PhaseJouee]) -> None:
    """Réécrit le classement final, ou le vide ; rien n'est touché s'il ne change pas."""
    voulu = {(rang.participant, rang.de, rang.a) for rang in classer(phases)} if phases else set()
    ecrit = ClassementFinal.objects.filter(epreuve=epreuve)
    if set(ecrit.values_list("inscription_id", "de", "a")) == voulu:
        return
    ecrit.delete()
    ClassementFinal.objects.bulk_create(
        ClassementFinal(epreuve=epreuve, inscription_id=inscription, de=de, a=a) for inscription, de, a in sorted(voulu)
    )


def suites(match: Match) -> list[Match]:
    """Les matchs commencés qui dépendent de celui-ci, dans sa phase et les suivantes, par numéro."""
    phase = Match.objects.filter(phase=match.phase_id).order_by("cle")
    dependent = set(dependants([lecture.prevu(m) for m in phase], match.cle))
    suivantes = Match.objects.filter(phase__epreuve=match.phase.epreuve_id, phase__ordre__gt=match.phase.ordre)
    touches = [*(m for m in phase if m.cle in dependent), *suivantes]
    return sorted((m for m in touches if commence(m)), key=lambda m: m.numero)
