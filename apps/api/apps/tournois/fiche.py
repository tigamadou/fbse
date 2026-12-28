"""Lecture de la page d'un tournoi (spec 4a, § 9). À lire dans `selections.lecture.instantane()`."""

from dataclasses import dataclass

from apps.inscriptions.nombres import inscrits_par_epreuve
from apps.joueurs.lecture import code_court
from apps.tournois.lecture import publies
from apps.tournois.liens import PREFIXE
from apps.tournois.models import Tournoi


@dataclass(frozen=True, kw_only=True)
class FicheLue:
    # lieu_accueil, communaute, reglement, image joints ; liaisons__jeu et etapes préchargés
    tournoi: Tournoi
    # Par épreuve
    inscrits: dict[int, int]
    code_court: str


def lire_fiche(slug: str) -> FicheLue | None:
    """None : le tournoi est absent ou en brouillon."""
    tournoi = (
        publies()
        .filter(slug=slug)
        .select_related("lieu_accueil", "communaute", "reglement", "image")
        .prefetch_related("liaisons__jeu", "etapes")
        .first()
    )
    if tournoi is None:
        return None
    return FicheLue(tournoi=tournoi, inscrits=inscrits_par_epreuve(tournoi), code_court=code_court(PREFIXE, tournoi.pk))
