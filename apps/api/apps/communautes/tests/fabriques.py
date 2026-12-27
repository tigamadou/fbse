from collections.abc import Sequence
from itertools import count
from typing import Any

from django.utils import timezone

from apps.communautes.models import Communaute, JeuDeLaCommunaute, LienDeJonction
from apps.jeux.models import Jeu
from apps.jeux.tests.fabriques import creer_jeu

_numeros = count(1)


def creer_communaute(jeu: Jeu | None = None, jeux: Sequence[Jeu] | None = None, **champs: object) -> Communaute:
    """Écrite sans le service : aucun lien court n'est créé."""
    numero = next(_numeros)
    valeurs: dict[str, Any] = {
        "nom": f"Communauté {numero}",
        "sigle": f"C{numero}",
        "slug": f"communaute-{numero}",
        "ville": "Cotonou",
        "departement": "littoral",
    }
    communaute = Communaute.objects.create(**(valeurs | champs))
    if jeux is None:
        jeux = [creer_jeu() if jeu is None else jeu]
    for ordre, liste in enumerate(jeux):
        JeuDeLaCommunaute.objects.create(communaute=communaute, jeu=liste, ordre=ordre)
    return communaute


def creer_lien_de_jonction(communaute: Communaute | None = None, **champs: object) -> LienDeJonction:
    """Contrôlé aujourd'hui, à la suite des autres."""
    communaute = creer_communaute() if communaute is None else communaute
    valeurs: dict[str, Any] = {
        "communaute": communaute,
        "service": "wa",
        "adresse": f"https://chat.whatsapp.com/Factice{next(_numeros)}",
        "controle_le": timezone.localdate(),
        "ordre": communaute.liens.count(),
    }
    return LienDeJonction.objects.create(**(valeurs | champs))
