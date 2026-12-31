"""Tableaux à élimination simple et double, placés comme sur la maquette."""

from collections.abc import Mapping, Sequence

from .types import MatchPrevu, Origine, Reglage

EXEMPT = Origine("exempt", None)
ETATS_ESSAYES = 100


def generer_elimination(
    participants: Sequence[int], reglage: Reglage, origines: Mapping[int, int] | None
) -> list[MatchPrevu]:
    taille = 2
    while taille < len(participants):
        taille *= 2
    if origines is not None:
        participants = _ecarter_les_memes_poules(participants, origines, taille)
    tableau = _Tableau(reglage)
    if reglage.format == "double":
        _double(tableau, participants, taille)
    else:
        _simple(tableau, participants, taille)
    return tableau.matchs


class _Tableau:
    """Accumule les matchs : la clé suit l'ordre de création."""

    def __init__(self, reglage: Reglage) -> None:
        self.reglage = reglage
        self.matchs: list[MatchPrevu] = []

    def tour(
        self,
        nom: str,
        tour: int,
        camps: Sequence[tuple[Origine, Origine]],
        *,
        finale: bool = False,
        conditionnel: bool = False,
    ) -> list[int]:
        cles = []
        for position, (a, b) in enumerate(camps, start=1):
            cles.append(len(self.matchs) + 1)
            self.matchs.append(
                MatchPrevu(
                    cle=cles[-1],
                    tableau=nom,
                    groupe=None,
                    tour=tour,
                    position=position,
                    journee=None,
                    manches=(finale and self.reglage.manches_finale) or self.reglage.manches,
                    a=a,
                    b=b,
                    conditionnel=conditionnel,
                )
            )
        return cles


def _ordre(taille: int) -> list[int]:
    """Têtes de série des camps « a » du premier tour d'un tableau de taille 2 × « taille »."""
    if taille == 1:
        return [1]
    ordre: list[int] = []
    for i, tete in enumerate(_ordre(taille // 2)):
        paire = [tete, taille + 1 - tete]
        ordre += paire if i % 2 == 0 else paire[::-1]
    return ordre


def _premier_tour(participants: Sequence[int], taille: int) -> list[tuple[Origine, Origine]]:
    def camp(tete: int) -> Origine:
        return Origine("participant", participants[tete - 1]) if tete <= len(participants) else EXEMPT

    return [(camp(tete), camp(taille + 1 - tete)) for tete in _ordre(taille // 2)]


def _vainqueurs(cles: Sequence[int]) -> list[tuple[Origine, Origine]]:
    return [(Origine("vainqueur", a), Origine("vainqueur", b)) for a, b in zip(cles[::2], cles[1::2], strict=True)]


def _simple(tableau: _Tableau, participants: Sequence[int], taille: int) -> None:
    camps = _premier_tour(participants, taille)
    tour = 1
    demies: list[int] = []
    while len(camps) > 1:
        demies = tableau.tour("gagnants", tour, camps)
        camps = _vainqueurs(demies)
        tour += 1
    if tableau.reglage.petite_finale and demies:
        tableau.tour("petite-finale", 1, [(Origine("perdant", demies[0]), Origine("perdant", demies[1]))])
    tableau.tour("gagnants", tour, camps, finale=True)


def _double(tableau: _Tableau, participants: Sequence[int], taille: int) -> None:
    gagnants = [tableau.tour("gagnants", 1, _premier_tour(participants, taille), finale=taille == 2)]
    while len(gagnants[-1]) > 1:
        camps = _vainqueurs(gagnants[-1])
        gagnants.append(tableau.tour("gagnants", len(gagnants) + 1, camps, finale=len(camps) == 1))
    perdants = _perdants(tableau, gagnants)
    finale = gagnants[-1][0]
    second = Origine("vainqueur", perdants) if perdants else Origine("perdant", finale)
    premiere = tableau.tour("grande-finale", 1, [(Origine("vainqueur", finale), second)], finale=True)[0]
    # Le second match garde les côtés : le perdant du premier en « a », son vainqueur en « b »
    retour = (Origine("perdant", premiere), Origine("vainqueur", premiere))
    tableau.tour("grande-finale", 2, [retour], finale=True, conditionnel=True)


def _perdants(tableau: _Tableau, gagnants: Sequence[Sequence[int]]) -> int | None:
    """Ajoute le tableau des perdants et rend la clé de sa finale (aucune à deux participants)."""
    if len(gagnants) == 1:
        return None
    premiers = [Origine("perdant", cle) for cle in gagnants[0]]
    cles = tableau.tour("perdants", 1, list(zip(premiers[::2], premiers[1::2], strict=True)))
    for r in range(2, len(gagnants) + 1):
        descendus = gagnants[r - 1]
        camps = [
            (Origine("vainqueur", cle), Origine("perdant", descendus[_croisement(r, i, len(descendus))]))
            for i, cle in enumerate(cles)
        ]
        cles = tableau.tour("perdants", 2 * (r - 1), camps, finale=r == len(gagnants))
        if r < len(gagnants):
            cles = tableau.tour("perdants", 2 * r - 1, _vainqueurs(cles))
    return cles[0]


def _croisement(r: int, i: int, nombre: int) -> int:
    """Match du tour gagnant « r » dont le perdant tombe à l'emplacement « i », pour retarder les revanches."""
    bloc = nombre >> (r - 2) if r >= 3 else 0
    return i ^ bloc if bloc else nombre - 1 - i


def _ecarter_les_memes_poules(participants: Sequence[int], origines: Mapping[int, int], taille: int) -> list[int]:
    """Permute les qualifiés d'un même rang de poule pour éviter au premier tour un adversaire de leur poule."""
    places = list(participants)
    vus: dict[int, int] = {}
    rangs: dict[int, list[int]] = {}  # rang de poule → places (têtes de série à partir de 0)
    for place, participant in enumerate(places):
        vus[origines[participant]] = vus.get(origines[participant], 0) + 1
        rangs.setdefault(vus[origines[participant]], []).append(place)
    fixes: set[int] = set()
    for rang in sorted(rangs):
        siennes = rangs[rang]
        joueurs = [places[place] for place in siennes]
        permises = []
        for joueur in joueurs:
            permises.append(
                [
                    place
                    for place in siennes
                    if taille - 1 - place not in fixes or origines[places[taille - 1 - place]] != origines[joueur]
                ]
            )
        for place, joueur in zip(siennes, _coupler(siennes, joueurs, permises), strict=True):
            places[place] = joueur
        fixes.update(siennes)
    return _defaire_les_duels(places, origines, list(rangs.values()), taille)


def _defaire_les_duels(
    places: list[int], origines: Mapping[int, int], rangs: Sequence[Sequence[int]], taille: int
) -> list[int]:
    """Échange des joueurs de même rang tant qu’un duel de même poule peut disparaître."""
    voisines = {place: siennes for siennes in rangs for place in siennes}

    def duel(etat: Sequence[int], place: int) -> bool:
        face = taille - 1 - place
        return face < len(etat) and origines[etat[place]] == origines[etat[face]]

    def mieux(depart: list[int]) -> list[int] | None:
        # Un échange qui ne gagne rien peut ouvrir la voie au suivant : on en essaie un nombre borné à la suite
        file, vus = [depart], {tuple(depart)}
        for etat in file:
            for place in (p for p in range(len(etat)) if duel(etat, p)):
                for autre in voisines[place]:
                    essai = list(etat)
                    essai[place], essai[autre] = essai[autre], essai[place]
                    paires = {min(p, taille - 1 - p) for p in (place, autre)}
                    ecart = sum(duel(essai, p) - duel(etat, p) for p in paires)
                    if ecart < 0:
                        return essai
                    if ecart == 0 and len(vus) < ETATS_ESSAYES and tuple(essai) not in vus:
                        vus.add(tuple(essai))
                        file.append(essai)
        return None

    while (essai := mieux(places)) is not None:
        places = essai
    return places


def _coupler(places: Sequence[int], joueurs: Sequence[int], permises: Sequence[Sequence[int]]) -> list[int]:
    """Couplage biparti maximal (Kuhn) : rend le joueur de chaque place, en gardant la sienne quand elle convient."""
    prises: dict[int, int] = {place: i for i, place in enumerate(places) if place in permises[i]}

    def placer(i: int, essayees: set[int]) -> bool:
        for place in permises[i]:
            if place in essayees:
                continue
            essayees.add(place)
            if place not in prises or placer(prises[place], essayees):
                prises[place] = i
                return True
        return False

    for i in range(len(places)):
        # Un joueur déjà placé, même déplacé depuis, ne se replace pas
        if i not in prises.values():
            placer(i, set())
    restants = [i for i in range(len(places)) if i not in prises.values()]
    # Dans un rang, les poules sont toutes différentes : leurs places interdites sont disjointes. Un joueur ne reste
    # sans place que si toutes lui sont interdites ; les autres gardent alors la leur, et la sienne est libre.
    prises.update({places[i]: i for i in restants})
    return [joueurs[prises[place]] for place in places]
