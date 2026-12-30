"""Un tournoi disputé, pour les tests des fiches, des pages et des annuaires."""

from datetime import date
from typing import Any

from django.utils import timezone

from apps.inscriptions.tests.fabriques import aligner, creer_inscription
from apps.joueurs.models import Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.teams.models import Passage, Team
from apps.teams.tests.fabriques import creer_passage
from apps.tournois.models import Tournoi, TournoiJeu
from apps.tournois.tests.fabriques import creer_tournoi


def mois_de_reference(epreuve: TournoiJeu) -> date:
    """Celui où se juge la composition : le début du tournoi, ou aujourd'hui s'il est à venir."""
    return min(epreuve.tournoi.debut, timezone.localdate()).replace(day=1)


def rendre_montrable(team: Team, epreuve: TournoiJeu) -> None:
    """Assez de joueurs de la team au mois de référence, partis depuis : l'effectif actuel ne change pas."""
    mois = mois_de_reference(epreuve)
    for _ in range(epreuve.titulaires or 0):
        creer_passage(team, creer_joueur(), role=Passage.Role.JOUEUR, jeu=epreuve.jeu, entree=mois, sortie=mois)


def disputer(
    joueur: Joueur | None = None,
    team: Team | None = None,
    *,
    etat: str = "inscrite",
    montrable: bool = True,
    **champs: Any,
) -> Tournoi:
    """Terminé à défaut. `team` seule : la team y est ; les deux : elle y aligne en plus le joueur.

    `montrable` à faux : la team a déjà les membres qu'il faut, ou ne doit pas les avoir.
    """
    valeurs: dict[str, Any] = {"statut": Tournoi.Statut.TERMINE} | champs
    tournoi = creer_tournoi(**valeurs)
    epreuve = tournoi.liaisons.get(ordre=1)
    if team is None:
        creer_inscription(epreuve, joueur=joueur, etat=etat)
        return tournoi
    TournoiJeu.objects.filter(pk=epreuve.pk).update(participants=TournoiJeu.Participants.TEAMS, titulaires=1)
    epreuve.refresh_from_db()
    inscription = creer_inscription(epreuve, team=team, etat=etat)
    if montrable:
        rendre_montrable(team, epreuve)
    if joueur is not None:
        aligner(inscription, joueur)
    return tournoi
