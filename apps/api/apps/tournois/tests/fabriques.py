from collections.abc import Sequence
from datetime import timedelta
from itertools import count
from typing import Any

from django.utils import timezone

from apps.jeux.models import Jeu
from apps.jeux.tests.fabriques import creer_jeu
from apps.tournois.models import EtapeDuDeroule, Tournoi, TournoiJeu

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
    # Les champs qui en excluent d'autres, sauf valeur donnée par l'appelant
    if champs.get("lieu_accueil") or champs.get("en_ligne"):
        valeurs["lieu_fr"] = ""
    if champs.get("homologue"):
        valeurs["officiel"] = False
    tournoi = Tournoi.objects.create(**(valeurs | champs))
    epreuves = [creer_jeu()] if jeux is None else jeux
    TournoiJeu.objects.bulk_create(TournoiJeu(tournoi=tournoi, jeu=jeu, ordre=o) for o, jeu in enumerate(epreuves, 1))
    return tournoi


def creer_etape(tournoi: Tournoi, **champs: object) -> EtapeDuDeroule:
    """À la suite des autres."""
    numero = next(_numeros)
    valeurs: dict[str, Any] = {
        "ordre": tournoi.etapes.count() + 1,
        "titre_fr": f"Étape {numero}",
        "phrase_fr": "Une phrase.",
    }
    return EtapeDuDeroule.objects.create(tournoi=tournoi, **(valeurs | champs))
