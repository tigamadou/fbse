"""Valeurs des chiffres clés montrés par le site : saisies, ou calculées sur la base."""

from apps.chiffres.models import ChiffreCle
from apps.joueurs.lecture import affichables
from apps.teams.models import Team

# Une valeur saisie pour ces clés est ignorée ; le modèle les garde, elles fixent l'ordre d'affichage
CALCULES = (ChiffreCle.Cle.JOUEURS, ChiffreCle.Cle.TEAMS)


def valeurs() -> dict[str, int]:
    saisies = dict(ChiffreCle.objects.exclude(cle__in=CALCULES).values_list("cle", "valeur"))
    return saisies | {ChiffreCle.Cle.JOUEURS: affichables().count(), ChiffreCle.Cle.TEAMS: Team.objects.count()}
