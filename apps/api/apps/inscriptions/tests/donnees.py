"""Un tournoi disputé, pour les tests des fiches, des pages et des annuaires."""

from typing import Any

from apps.inscriptions.tests.fabriques import aligner, creer_inscription
from apps.joueurs.models import Joueur
from apps.teams.models import Team
from apps.tournois.models import Tournoi, TournoiJeu
from apps.tournois.tests.fabriques import creer_tournoi


def disputer(
    joueur: Joueur | None = None, team: Team | None = None, *, etat: str = "inscrite", **champs: Any
) -> Tournoi:
    """Terminé à défaut. `team` seule : la team y est ; les deux : elle y aligne le joueur."""
    valeurs: dict[str, Any] = {"statut": Tournoi.Statut.TERMINE} | champs
    tournoi = creer_tournoi(**valeurs)
    epreuve = tournoi.liaisons.get(ordre=1)
    if team is None:
        creer_inscription(epreuve, joueur=joueur, etat=etat)
        return tournoi
    TournoiJeu.objects.filter(pk=epreuve.pk).update(participants=TournoiJeu.Participants.TEAMS, titulaires=1)
    epreuve.refresh_from_db()
    inscription = creer_inscription(epreuve, team=team, etat=etat)
    if joueur is not None:
        aligner(inscription, joueur)
    return tournoi
