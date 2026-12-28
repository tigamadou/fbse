"""Épreuves, inscriptions et alignés sans les services : aucune règle n'est jouée, seule la base juge."""

from typing import Any

from apps.inscriptions.models import Aligne, Inscription
from apps.joueurs.models import Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.teams.tests.fabriques import creer_team
from apps.tournois.models import TournoiJeu
from apps.tournois.tests.fabriques import creer_tournoi

TITULAIRES = 2


def creer_epreuve(
    participants: str = "joueurs",
    *,
    titulaires: int | None = None,
    remplacants: int = 0,
    places: int | None = None,
    **tournoi: object,
) -> TournoiJeu:
    """La seule épreuve d'un nouveau tournoi ; « teams » sans titulaires en demande deux."""
    if participants == "teams" and titulaires is None:
        titulaires = TITULAIRES
    epreuve = creer_tournoi(**tournoi).liaisons.get()
    epreuve.participants, epreuve.places = participants, places
    epreuve.titulaires, epreuve.remplacants = titulaires, remplacants
    epreuve.save()
    return epreuve


def creer_inscription(epreuve: TournoiJeu | None = None, **champs: object) -> Inscription:
    epreuve = epreuve or creer_epreuve()
    valeurs: dict[str, Any] = {"origine": "federation"}
    if "joueur" not in champs and "team" not in champs:
        if epreuve.participants == "teams":
            valeurs["team"] = creer_team()
        else:
            valeurs["joueur"] = creer_joueur()
    return Inscription.objects.create(epreuve=epreuve, **(valeurs | champs))


def aligner(inscription: Inscription, *joueurs: Joueur, titulaire: bool = True) -> list[Aligne]:
    """À la suite des autres."""
    debut = inscription.alignes.count()
    return [
        Aligne.objects.create(inscription=inscription, joueur=joueur, titulaire=titulaire, ordre=ordre)
        for ordre, joueur in enumerate(joueurs, debut)
    ]
