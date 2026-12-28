"""Le chiffre saisi de la maquette, « matchs » ; les autres sont calculés (voir `lecture`)."""

from apps.chiffres.models import ChiffreCle

Cle = ChiffreCle.Cle
CHIFFRES = {Cle.MATCHS: 3274}


def charger() -> None:
    for cle, valeur in CHIFFRES.items():
        ChiffreCle.objects.update_or_create(cle=cle, defaults={"valeur": valeur})
