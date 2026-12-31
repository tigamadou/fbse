"""Fait avancer les camps à partir des issues connues et propage les exemptions."""

from collections.abc import Mapping, Sequence

from .elimination import EXEMPT
from .types import Issue, MatchPrevu, Origine, Resolution

SOURCES = ("vainqueur", "perdant")
FORFAITS = {"": "", "a": "b", "b": "a", "double": ""}  # forfait → camp vainqueur


def cote_vainqueur(issue: Issue) -> str:
    """« a », « b », ou vide : double forfait et match nul n'ont pas de vainqueur."""
    if issue.forfait not in FORFAITS:
        raise ValueError(f"Forfait inconnu : « {issue.forfait} ».")
    if issue.forfait:
        return FORFAITS[issue.forfait]
    return "" if issue.a == issue.b else "a" if issue.a > issue.b else "b"


def sorties(camps: tuple[Origine, Origine], issue: Issue | None) -> tuple[Origine | None, Origine | None]:
    """Vainqueur et perdant d'un match ; EXEMPT : n'existera pas ; None : pas encore connu."""
    a, b = camps
    if EXEMPT in camps:
        seul = b if a == EXEMPT else a
        return (seul if seul.genre in ("participant", "exempt") else None), EXEMPT
    if issue is None:
        return None, None
    cote = cote_vainqueur(issue)
    if not cote:
        return EXEMPT, EXEMPT
    return (a, b) if cote == "a" else (b, a)


def resoudre(matchs: Sequence[MatchPrevu], issues: Mapping[int, Issue]) -> Resolution:
    """Refuse par ValueError une issue sur un match qui ne se joue pas, de forfait inconnu, ou un nul hors poule."""
    camps: dict[int, tuple[Origine, Origine]] = {}
    exemptes, sans_objet, jouables = set[int](), set[int](), set[int]()

    def camp(origine: Origine) -> Origine:
        if origine.genre not in SOURCES:
            return origine
        cle = origine.valeur
        assert cle is not None  # noqa: S101 : une origine « vainqueur » ou « perdant » nomme son match
        connu = sorties(camps[cle], issues.get(cle))[SOURCES.index(origine.genre)]
        return origine if connu is None else connu

    for match in sorted(matchs, key=lambda m: m.cle):
        a, b = camps[match.cle] = camp(match.a), camp(match.b)
        if EXEMPT in (a, b):
            exemptes.add(match.cle)
        # Le second match de grande finale ne se joue que si le camp « b » a gagné le premier
        premier = match.b.valeur
        if match.conditionnel and not (premier in issues and cote_vainqueur(issues[premier]) == "b"):  # type: ignore[index]
            sans_objet.add(match.cle)
        jouable = a.genre == b.genre == "participant" and match.cle not in sans_objet
        if match.cle in issues and not jouable:
            raise ValueError(f"Le match {match.cle} ne peut pas se jouer : il n'attend pas de résultat.")
        issue = issues.get(match.cle)
        # Un nul ne se conçoit qu’en poule et en championnat : ailleurs, personne n’avancerait
        if issue is not None and not cote_vainqueur(issue) and not issue.forfait and match.tableau != "poule":
            raise ValueError(f"Le match {match.cle} ne peut pas rester sans vainqueur.")
        if jouable and match.cle not in issues:
            jouables.add(match.cle)
    if inconnues := set(issues) - set(camps):
        raise ValueError(f"Le match {min(inconnues)} ne peut pas se jouer : il n'existe pas.")
    return Resolution(
        camps=camps,
        exemptes=frozenset(exemptes),
        sans_objet=frozenset(sans_objet),
        jouables=frozenset(jouables),
        finie=not jouables,
    )


def dependants(matchs: Sequence[MatchPrevu], cle: int) -> list[int]:
    """Clés des matchs qui reçoivent, directement ou non, un camp du match « cle »."""
    atteints = {cle}
    for match in sorted(matchs, key=lambda m: m.cle):
        if any(o.genre in SOURCES and o.valeur in atteints for o in (match.a, match.b)):
            atteints.add(match.cle)
    return sorted(atteints - {cle})
