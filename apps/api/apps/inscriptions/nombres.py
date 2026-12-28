"""Les nombres tirés des inscriptions. N'importe que les modèles et la lecture des tournois : sans cycle."""

from apps.inscriptions.models import Inscription

# Les états qui prennent une place et se comptent
COMPTEES: tuple[str, ...] = (Inscription.Etat.INSCRITE.value, Inscription.Etat.PRESENTE.value)
