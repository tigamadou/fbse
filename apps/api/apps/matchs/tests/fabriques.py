"""Épreuves inscrites, phases et matchs sans les services : aucune règle n'est jouée, seule la base juge."""

from itertools import count
from typing import Any

from apps.inscriptions.models import Inscription
from apps.inscriptions.tests.fabriques import creer_epreuve, creer_inscription
from apps.matchs.models import Match, Phase
from apps.tournois.models import TournoiJeu

_numeros = count(1)


def creer_epreuve_inscrite(
    n: int, participants: str = "joueurs", **reglages: Any
) -> tuple[TournoiJeu, list[Inscription]]:
    """`reglages` : ceux de `creer_epreuve` et du tournoi."""
    epreuve = creer_epreuve(participants, **reglages)
    return epreuve, [creer_inscription(epreuve) for _ in range(n)]


def creer_phase(epreuve: TournoiJeu | None = None, **champs: Any) -> Phase:
    epreuve = epreuve or creer_epreuve()
    valeurs: dict[str, Any] = {"ordre": epreuve.phases.count() + 1, "format": "simple", "manches": 3}
    return Phase.objects.create(epreuve=epreuve, **(valeurs | champs))


def creer_match(phase: Phase | None = None, **champs: Any) -> Match:
    """Sans camps à défaut ; le numéro et la clé se suivent d'un appel à l'autre."""
    phase = phase or creer_phase()
    numero = next(_numeros)
    valeurs: dict[str, Any] = {
        "tournoi": phase.epreuve.tournoi,
        "numero": numero,
        "cle": numero,
        "tableau": "gagnants",
        "tour": 1,
        "position": 1,
        "manches": phase.manches,
        "origine_a_genre": "participant",
        "origine_b_genre": "participant",
    }
    return Match.objects.create(phase=phase, **(valeurs | champs))
