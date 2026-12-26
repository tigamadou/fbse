"""Teams et passages sans les services : aucun lien court n'est créé."""

from collections.abc import Sequence
from datetime import date
from itertools import count
from typing import Any

from apps.jeux.models import Jeu
from apps.joueurs.models import Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.teams.models import JeuDeLaTeam, Passage, Team

_numeros = count(1)


def creer_team(jeux: Sequence[Jeu] = (), **champs: object) -> Team:
    numero = next(_numeros)
    valeurs: dict[str, Any] = {
        "nom": f"Team {numero}",
        "slug": f"team-{numero}",
        "tag": f"T{numero}",
        "ville": "Cotonou",
        "departement": "littoral",
    }
    team = Team.objects.create(**(valeurs | champs))
    for ordre, jeu in enumerate(jeux):
        JeuDeLaTeam.objects.create(team=team, jeu=jeu, ordre=ordre)
    return team


def creer_passage(team: Team | None = None, joueur: Joueur | None = None, **champs: object) -> Passage:
    valeurs: dict[str, Any] = {"role": "manager", "entree": date(2025, 1, 1)}
    return Passage.objects.create(team=team or creer_team(), joueur=joueur or creer_joueur(), **(valeurs | champs))
