"""Données des tests de lecture publique des teams."""

from datetime import date

from apps.joueurs.models import Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.selections.models import Selection
from apps.selections.tests.fabriques import creer_ligne, creer_selection
from apps.teams.models import Passage, Team
from apps.teams.tests.fabriques import creer_passage

# Les façons d'être retenu ; « age-inconnu » laisse la valeur par défaut
CAS = ("mineur", "age-inconnu", "jeunes", "masque")
_CHAMPS: dict[str, dict[str, object]] = {"mineur": {"mineur": True}, "masque": {"masque": True}, "jeunes": {}}


def creer_retenu(cas: str, **champs: object) -> Joueur:
    if cas == "age-inconnu":
        # Sans la fabrique, qui déclare tout joueur majeur
        return Joueur.objects.create(**({"pseudo": cas, "slug": cas} | champs))
    joueur = creer_joueur(**(_CHAMPS[cas] | champs))
    if cas == "jeunes":
        selection = creer_selection(categorie=Selection.Categorie.JEUNES, etat=Selection.Etat.BROUILLON)
        creer_ligne(selection, joueur)
    return joueur


def passer(team: Team, joueur: Joueur, entree: date, sortie: date | None = None, **champs: object) -> Passage:
    return creer_passage(team, joueur, entree=entree, sortie=sortie, **champs)
