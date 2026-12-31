"""Données échangées avec le moteur. Un participant est un entier opaque, reçu dans l'ordre des têtes de série."""

from collections.abc import Collection, Mapping, Sequence
from dataclasses import dataclass, field


@dataclass(frozen=True, kw_only=True)
class Reglage:
    format: str  # poules | championnat | simple | double
    manches: int
    manches_finale: int | None = None
    petite_finale: bool = False
    poules: int = 1
    qualifies: int = 0
    aller_retour: bool = False


@dataclass(frozen=True)
class Origine:
    genre: str  # participant | vainqueur | perdant | exempt
    valeur: int | None  # le participant, ou la clé du match source


@dataclass(frozen=True, kw_only=True)
class MatchPrevu:
    cle: int
    tableau: str  # gagnants | perdants | grande-finale | petite-finale | poule
    groupe: int | None
    tour: int
    position: int
    journee: int | None
    manches: int
    a: Origine
    b: Origine
    conditionnel: bool  # second match de grande finale


@dataclass(frozen=True, kw_only=True)
class Issue:
    a: int
    b: int
    forfait: str = ""  # "" | a | b | double


@dataclass(frozen=True, kw_only=True)
class Rang:
    participant: int
    de: int
    a: int
    aleatoire: bool = False  # départagé par le sort


@dataclass(frozen=True, kw_only=True)
class Resolution:
    camps: Mapping[int, tuple[Origine, Origine]]  # par clé : participant, exempt, ou l'origine encore inconnue
    exemptes: frozenset[int]  # un camp au moins est exempt : jamais joué
    sans_objet: frozenset[int]  # second match de grande finale inutile
    jouables: frozenset[int]  # deux participants connus, aucune issue
    finie: bool  # plus rien à jouer


@dataclass(frozen=True, kw_only=True)
class Ligne:
    participant: int
    rang: int
    joues: int
    gagnes: int
    nuls: int
    perdus: int
    manches: tuple[int, int]  # gagnées, perdues
    points: int
    aleatoire: bool  # départagé par le sort
    a_departager: bool  # seul le tirage au sort, pas encore fait, peut départager
    disqualifie: bool


@dataclass(frozen=True, kw_only=True)
class PhaseJouee:
    reglage: Reglage
    participants: Sequence[int]
    matchs: Sequence[MatchPrevu]
    issues: Mapping[int, Issue]
    tirages: Mapping[int, Mapping[int, int]] = field(default_factory=dict)  # groupe → participant → rang tiré
    disqualifies: Collection[int] = ()
