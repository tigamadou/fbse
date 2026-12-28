"""Les six teams MLBB fictives des tournois, faites des 31 premiers joueurs de `joueurs/demo_inscrits.py`. Chargées
seulement par la démonstration des inscriptions, jamais par celle des teams.
"""

from datetime import date
from typing import NamedTuple

from apps.jeux.models import Jeu
from apps.joueurs import demo_inscrits as demo_joueurs
from apps.teams.models import Passage, Team
from apps.teams.services import DonneesPassage, DonneesTeam, enregistrer_passage, enregistrer_team


class EquipeMlbb(NamedTuple):
    tag: str
    nom: str
    ville: str
    departement: str


EQUIPES = (
    EquipeMlbb("HMT", "Harmattan Five", "Cotonou", "littoral"),
    EquipeMlbb("BBF", "Baobab Force", "Parakou", "borgou"),
    EquipeMlbb("LGR", "Lagune Raiders", "Porto-Novo", "oueme"),
    EquipeMlbb("SVW", "Savane Wolves", "Djougou", "donga"),
    EquipeMlbb("PRG", "Pirogue Gaming", "Grand-Popo", "mono"),
    EquipeMlbb("CLM", "Colline Mambas", "Dassa-Zoumè", "collines"),
)
TITULAIRES = 5
ENTREE = date(2026, 1, 1)


def _equipe(equipe: EquipeMlbb) -> Team:
    existante = Team.objects.filter(tag=equipe.tag).first()
    if existante is not None:
        return existante
    donnees = DonneesTeam(
        nom=equipe.nom,
        tag=equipe.tag,
        ville=equipe.ville,
        departement=equipe.departement,
        jeux=[Jeu.objects.get(slug="mlbb")],
    )
    return enregistrer_team(donnees)


def charger() -> list[Team]:
    """Cinq passages par team, un sixième pour la première (son remplaçant). Relançable sans rien réécrire."""
    joueurs = demo_joueurs.charger()
    teams = [_equipe(equipe) for equipe in EQUIPES]
    # La première prend un joueur de plus que les autres
    effectifs = [joueurs[: TITULAIRES + 1]]
    effectifs += [
        joueurs[debut : debut + TITULAIRES]
        for debut in range(TITULAIRES + 1, len(EQUIPES) * TITULAIRES + 1, TITULAIRES)
    ]
    passes = set(Passage.objects.filter(team__in=teams).values_list("team_id", "joueur_id"))
    for team, effectif in zip(teams, effectifs, strict=True):
        for rang, joueur in enumerate(effectif):
            if (team.pk, joueur.pk) in passes:
                continue
            donnees = DonneesPassage(
                team=team,
                joueur=joueur,
                role="joueur",
                jeu=Jeu.objects.get(slug="mlbb"),
                capitaine=rang == 0,
                entree=ENTREE,
            )
            enregistrer_passage(donnees)
    return teams
