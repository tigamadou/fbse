"""Les chiffres saisis de la maquette ; « joueurs » et « teams » sont calculés (voir `lecture`)."""

from apps.chiffres.models import ChiffreCle

Cle = ChiffreCle.Cle
CHIFFRES = {Cle.TOURNOIS: 142, Cle.MATCHS: 3274, Cle.LIEUX: 57}


def charger() -> None:
    for cle, valeur in CHIFFRES.items():
        ChiffreCle.objects.update_or_create(cle=cle, defaults={"valeur": valeur})
