"""Moteur des compétitions : calcul pur, sans Django, sans base, sans hasard ni horloge."""

from .classement import annules, classer, qualifier, table
from .generation import generer
from .regles import verifier_enchainement, verifier_score
from .resolution import dependants, resoudre
from .types import Issue, Ligne, MatchPrevu, Origine, PhaseJouee, Rang, Reglage, Resolution

__all__ = [
    "Issue",
    "Ligne",
    "MatchPrevu",
    "Origine",
    "PhaseJouee",
    "Rang",
    "Reglage",
    "Resolution",
    "annules",
    "classer",
    "dependants",
    "generer",
    "qualifier",
    "resoudre",
    "table",
    "verifier_enchainement",
    "verifier_score",
]
