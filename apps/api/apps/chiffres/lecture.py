"""Valeurs des chiffres clés montrés par le site : saisies, ou calculées sur la base."""

from apps.chiffres.models import ChiffreCle
from apps.joueurs.lecture import affichables
from apps.lieux.lecture import publies
from apps.teams.models import Team
from apps.tournois.lecture import ORGANISES
from apps.tournois.models import Tournoi

# Une valeur saisie pour ces clés est ignorée ; le modèle les garde, elles fixent l'ordre d'affichage
CALCULES = (ChiffreCle.Cle.JOUEURS, ChiffreCle.Cle.TEAMS, ChiffreCle.Cle.TOURNOIS, ChiffreCle.Cle.LIEUX)


def valeurs() -> dict[str, int]:
    saisies = dict(ChiffreCle.objects.exclude(cle__in=CALCULES).values_list("cle", "valeur"))
    calcules = {
        ChiffreCle.Cle.JOUEURS: affichables().count(),
        ChiffreCle.Cle.TEAMS: Team.objects.count(),
        # Jeunes compris : ce total ne désigne personne
        ChiffreCle.Cle.TOURNOIS: Tournoi.objects.filter(statut__in=ORGANISES).count(),
        ChiffreCle.Cle.LIEUX: publies().count(),
    }
    return saisies | calcules
