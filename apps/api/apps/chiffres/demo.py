"""Les cinq chiffres de la maquette."""

from apps.chiffres.models import ChiffreCle

Cle = ChiffreCle.Cle
CHIFFRES = {Cle.JOUEURS: 4812, Cle.TEAMS: 386, Cle.TOURNOIS: 142, Cle.MATCHS: 3274, Cle.LIEUX: 57}


def charger() -> None:
    for cle, valeur in CHIFFRES.items():
        ChiffreCle.objects.update_or_create(cle=cle, defaults={"valeur": valeur})
