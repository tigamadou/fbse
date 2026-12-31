"""Table d’une poule, départages, qualifiés et classement final (spec 4b, § 5)."""

from collections.abc import Callable, Collection, Mapping, Sequence
from dataclasses import dataclass, field

from .resolution import cote_vainqueur, resoudre, sorties
from .types import Issue, Ligne, MatchPrevu, PhaseJouee, Rang, Resolution


def annules(matchs: Sequence[MatchPrevu], issues: Mapping[int, Issue], disqualifies: Collection[int]) -> set[int]:
    """Matchs de poule d'un disqualifié qui en a joué moins de la moitié : tous les siens sont annulés."""
    cles: set[int] = set()
    for disqualifie in disqualifies:
        siens = [m.cle for m in matchs if m.tableau == "poule" and disqualifie in (m.a.valeur, m.b.valeur)]
        joues = sum(1 for cle in siens if cle in issues and not issues[cle].forfait)
        if 2 * joues < len(siens):
            cles.update(siens)
    return cles


@dataclass
class _Bilan:
    joues: int = 0
    gagnes: int = 0
    nuls: int = 0
    perdus: int = 0
    pour: int = 0
    contre: int = 0
    # Points pris à chaque adversaire, pour départager les ex æquo entre eux
    face_a: dict[int, int] = field(default_factory=dict)

    @property
    def points(self) -> int:
        return 3 * self.gagnes + self.nuls

    def noter(self, adversaire: int, pour: int, contre: int, resultat: str) -> None:
        self.joues += 1
        self.pour += pour
        self.contre += contre
        self.gagnes += resultat == "gagne"
        self.nuls += resultat == "nul"
        self.perdus += resultat == "perdu"
        points = {"gagne": 3, "nul": 1, "perdu": 0}[resultat]
        self.face_a[adversaire] = self.face_a.get(adversaire, 0) + points


def _bilans(matchs: Sequence[MatchPrevu], issues: Mapping[int, Issue], ignores: set[int]) -> dict[int, _Bilan]:
    bilans: dict[int, _Bilan] = {}
    for match in matchs:
        a, b = match.a.valeur, match.b.valeur
        assert a is not None  # noqa: S101 : un match de poule réunit toujours deux participants
        assert b is not None  # noqa: S101
        bilan_a, bilan_b = bilans.setdefault(a, _Bilan()), bilans.setdefault(b, _Bilan())
        issue = issues.get(match.cle)
        if issue is None or match.cle in ignores:
            continue
        cote = cote_vainqueur(issue)
        if issue.forfait:
            large = match.manches // 2 + 1
            pour_a, pour_b = large if cote == "a" else 0, large if cote == "b" else 0
        else:
            pour_a, pour_b = issue.a, issue.b
        nul = "perdu" if issue.forfait else "nul"  # double forfait : une défaite pour les deux
        resultat_a, resultat_b = {"a": ("gagne", "perdu"), "b": ("perdu", "gagne"), "": (nul, nul)}[cote]
        bilan_a.noter(b, pour_a, pour_b, resultat_a)
        bilan_b.noter(a, pour_b, pour_a, resultat_b)
    return bilans


def _separer(membres: Sequence[int], critere: Callable[[int], int]) -> list[list[int]]:
    """Paquets d'ex æquo, du meilleur au moins bon."""
    valeurs = {membre: critere(membre) for membre in membres}
    return [[m for m in membres if valeurs[m] == valeur] for valeur in sorted(set(valeurs.values()), reverse=True)]


Paquet = tuple[list[int], bool, bool]  # ex æquo, départagés par le sort, à départager par le sort


def _ordonner(membres: list[int], bilans: Mapping[int, _Bilan], tirages: Mapping[int, int]) -> list[Paquet]:
    """Départage des participants à égalité de points ; chaque sous-groupe repart de ses seuls résultats."""
    if len(membres) == 1:
        return [(membres, False, False)]
    criteres: tuple[Callable[[int], int], ...] = (
        lambda p: sum(bilans[p].face_a.get(autre, 0) for autre in membres),
        lambda p: bilans[p].pour - bilans[p].contre,
        lambda p: bilans[p].pour,
    )
    for critere in criteres:
        paquets = _separer(membres, critere)
        if len(paquets) > 1:
            return [rendu for paquet in paquets for rendu in _ordonner(paquet, bilans, tirages)]
    if all(membre in tirages for membre in membres):
        return [([membre], True, False) for membre in sorted(membres, key=lambda p: (tirages[p], p))]
    return [(sorted(membres), False, True)]


def table(
    matchs: Sequence[MatchPrevu],
    issues: Mapping[int, Issue],
    groupe: int,
    tirages: Mapping[int, int],
    exclus: Collection[int],
) -> list[Ligne]:
    """Classement d'une poule. « exclus » : les disqualifiés, rangés après tous les autres."""
    poule = [m for m in matchs if m.tableau == "poule" and m.groupe == groupe]
    bilans = _bilans(poule, issues, annules(poule, issues, exclus))
    actifs = [p for p in bilans if p not in exclus]
    paquets = [
        rendu for paquet in _separer(actifs, lambda p: bilans[p].points) for rendu in _ordonner(paquet, bilans, tirages)
    ]
    paquets.append((sorted(p for p in bilans if p in exclus), False, False))
    lignes: list[Ligne] = []
    for membres, aleatoire, a_departager in paquets:
        rang = len(lignes) + 1
        lignes += [
            Ligne(
                participant=p,
                rang=rang,
                joues=bilans[p].joues,
                gagnes=bilans[p].gagnes,
                nuls=bilans[p].nuls,
                perdus=bilans[p].perdus,
                manches=(bilans[p].pour, bilans[p].contre),
                points=bilans[p].points,
                aleatoire=aleatoire,
                a_departager=a_departager,
                disqualifie=p in exclus,
            )
            for p in membres
        ]
    return lignes


def qualifier(tables: Sequence[Sequence[Ligne]], qualifies: int) -> tuple[list[int], dict[int, int]]:
    """Qualifiés dans l'ordre des têtes de série et poule de chacun : les entrées de « generer »."""
    eligibles = [[ligne for ligne in lignes if not ligne.disqualifie] for lignes in tables]
    if any(ligne.a_departager for lignes in eligibles for ligne in lignes[:qualifies]):
        raise ValueError("Départage à tirer au sort avant de désigner les qualifiés.")
    participants: list[int] = []
    origines: dict[int, int] = {}
    for rang in range(qualifies):
        for poule, lignes in enumerate(eligibles, start=1):
            if rang < len(lignes):
                participants.append(lignes[rang].participant)
                origines[lignes[rang].participant] = poule
    return participants, origines


def classer(phases: Sequence[PhaseJouee]) -> list[Rang]:
    """Classement final, phases dans l'ordre joué. Refuse par ValueError une phase inachevée.

    Les éliminés d'une phase viennent après tous ceux de la suivante, à des places contiguës.
    """
    rangs: list[Rang] = []
    places: set[int] = set()
    for phase in reversed(phases):
        groupes, aleatoires = _groupes(phase)
        for groupe in groupes:
            membres = [p for p in groupe if p not in places]
            de = len(places) + 1
            places.update(membres)
            rangs += [Rang(participant=p, de=de, a=len(places), aleatoire=p in aleatoires) for p in membres]
    return sorted(rangs, key=lambda rang: (rang.de, rang.participant))


def _groupes(phase: PhaseJouee) -> tuple[list[list[int]], set[int]]:
    """Participants d'une phase, du meilleur paquet d'ex æquo au moins bon, et ceux que le sort a départagés."""
    ignores = annules(phase.matchs, phase.issues, phase.disqualifies)
    resolution = resoudre(phase.matchs, {cle: issue for cle, issue in phase.issues.items() if cle not in ignores})
    if resolution.jouables - ignores:
        raise ValueError("Le classement attend la fin : une phase n'est pas terminée.")
    if not phase.matchs:
        # Moins de deux qualifiés : la phase n'a rien à jouer
        return [list(phase.participants)], set()
    if phase.reglage.format in ("poules", "championnat"):
        return _groupes_de_poules(phase)
    return _groupes_d_elimination(phase, resolution), set()


def _groupes_de_poules(phase: PhaseJouee) -> tuple[list[list[int]], set[int]]:
    """Par rang de poule, toutes poules confondues ; les disqualifiés ensemble, en dernier."""
    lignes = [
        ligne
        for groupe in sorted({m.groupe for m in phase.matchs if m.groupe is not None})
        for ligne in table(phase.matchs, phase.issues, groupe, phase.tirages.get(groupe, {}), phase.disqualifies)
    ]
    actives = [ligne for ligne in lignes if not ligne.disqualifie]
    groupes = [
        [ligne.participant for ligne in actives if ligne.rang == rang] for rang in sorted({x.rang for x in actives})
    ]
    groupes.append([ligne.participant for ligne in lignes if ligne.disqualifie])
    return groupes, {ligne.participant for ligne in lignes if ligne.aleatoire}


def _groupes_d_elimination(phase: PhaseJouee, resolution: Resolution) -> list[list[int]]:
    """Par tour de sortie, du champion aux éliminés du premier tour."""
    tableaux: dict[str, list[MatchPrevu]] = {}
    for match in sorted(phase.matchs, key=lambda m: m.cle):
        tableaux.setdefault(match.tableau, []).append(match)

    def vainqueur(match: MatchPrevu) -> list[int]:
        gagnant = sorties(resolution.camps[match.cle], phase.issues.get(match.cle))[0]
        return [gagnant.valeur] if gagnant is not None and gagnant.valeur is not None else []

    def elimines(match: MatchPrevu) -> list[int]:
        """Les perdants d'un match joué ; les deux en cas de double forfait, personne pour un camp qui passe seul."""
        issue = phase.issues.get(match.cle)
        if issue is None:
            return []
        a, b = (camp.valeur for camp in resolution.camps[match.cle])
        assert a is not None  # noqa: S101 : un match joué réunit deux participants
        assert b is not None  # noqa: S101
        return {"a": [b], "b": [a], "": [a, b]}[cote_vainqueur(issue)]

    if phase.reglage.format == "simple":
        return _sorties_en_simple(tableaux, vainqueur, elimines)
    return _sorties_en_double(tableaux, resolution, vainqueur, elimines)


Lecture = Callable[[MatchPrevu], list[int]]


def _sorties_en_simple(
    tableaux: Mapping[str, Sequence[MatchPrevu]], vainqueur: Lecture, elimines: Lecture
) -> list[list[int]]:
    finale = tableaux["gagnants"][-1]
    petite = tableaux.get("petite-finale", [])
    groupes = [vainqueur(finale), elimines(finale)]
    for match in petite:
        groupes += [vainqueur(match), elimines(match)]
    for tour in range(finale.tour - 1, 0, -1):
        # Le perdant d'une demi-finale dispute la petite finale : seul un double forfait l'élimine là
        va_en_petite_finale = bool(petite) and tour == finale.tour - 1
        groupes.append(
            [
                p
                for match in tableaux["gagnants"]
                if match.tour == tour
                for p in elimines(match)
                if not va_en_petite_finale or len(elimines(match)) == 2
            ]
        )
    return groupes


def _sorties_en_double(
    tableaux: Mapping[str, Sequence[MatchPrevu]], resolution: Resolution, vainqueur: Lecture, elimines: Lecture
) -> list[list[int]]:
    premiere, second = tableaux["grande-finale"]
    decisive = premiere if second.cle in resolution.sans_objet else second
    groupes = [vainqueur(decisive), elimines(decisive)]
    perdants = tableaux.get("perdants", [])
    for tour in range(max((m.tour for m in perdants), default=1), 0, -1):
        # Au tableau gagnant, seul un double forfait élimine : avec le tour perdant qu'il aurait rejoint
        groupes.append(
            [p for m in perdants if m.tour == tour for p in elimines(m)]
            + [
                p
                for m in tableaux["gagnants"]
                if max(1, 2 * (m.tour - 1)) == tour and len(elimines(m)) == 2
                for p in elimines(m)
            ]
        )
    return groupes
