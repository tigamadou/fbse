from collections.abc import Sequence
from datetime import timedelta
from itertools import count
from typing import Any

from django.utils import timezone

from apps.jeux.models import Jeu
from apps.jeux.tests.fabriques import creer_jeu
from apps.tournois.models import Tournoi

_numeros = count(1)


def creer_tournoi(jeux: Sequence[Jeu] | None = None, **champs: object) -> Tournoi:
    numero = next(_numeros)
    debut = timezone.localdate() + timedelta(days=10)
    valeurs: dict[str, Any] = {
        "nom_fr": f"Tournoi {numero}",
        "slug": f"tournoi-{numero}",
        "debut": debut,
        "fin": debut + timedelta(days=1),
        "lieu_fr": "Cotonou",
        "statut": Tournoi.Statut.A_VENIR,
    }
    tournoi = Tournoi.objects.create(**(valeurs | champs))
    tournoi.definir_jeux([creer_jeu()] if jeux is None else jeux)
    return tournoi
