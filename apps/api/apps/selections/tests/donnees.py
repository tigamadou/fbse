"""Jeu de données des tests de routes : une sélection complète, au jour et au mois."""

from dataclasses import dataclass
from datetime import date, timedelta
from typing import Any

from django.utils import timezone

from apps.images.models import Image
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.tests.fabriques import creer_joueur
from apps.liens.services import creer_lien
from apps.selections.models import Echeance, Selection, Staff
from apps.selections.tests.fabriques import (
    creer_echeance,
    creer_image,
    creer_ligne,
    creer_resultat,
    creer_selection,
)

ETAPE_FR = {"titre": "Classement national", "texte": "Les quatre premiers."}
ETAPE_EN = {"titre": "National ranking", "texte": "The top four."}


@dataclass(frozen=True)
class Complete:
    selection: Selection
    equipe: Image
    portrait: Image
    stage: Echeance
    mondial: Echeance
    jour: date
    mois: date


def image_json(image: Image) -> dict[str, Any]:
    return {
        "adresse": image.adresse,
        "largeur": image.largeur,
        "hauteur": image.hauteur,
        "partage": image.partage,
        "declinaisons": image.declinaisons,
    }


def selection_complete() -> Complete:
    jeu = creer_jeu(nom="Tekken 8", code="TK8")
    equipe, portrait = creer_image(), creer_image()
    selection = creer_selection(
        jeu=jeu,
        slug="tekken-8-open",
        image=equipe,
        accroche_fr="Sur classement.",
        accroche_en="By ranking.",
        etapes_fr=[ETAPE_FR],
        etapes_en=[ETAPE_EN],
    )
    joueur = creer_joueur(pseudo="Kpakpato", image=portrait, prenom="Rodrigue", nom="Ahouansou")
    creer_ligne(selection, joueur, capitaine=True, nombre_selections=4, rang=1)
    Staff.objects.create(selection=selection, nom="Prénom Nom", role_fr="Sélectionneur", role_en="Head coach")
    jour = timezone.localdate() + timedelta(days=10)
    mois = (jour + timedelta(days=62)).replace(day=1)
    stage = creer_echeance(
        [selection], nom_fr="Stage", nom_en="Camp", lieu_fr="Cotonou", debut=jour, type="preparation"
    )
    mondial = creer_echeance(
        [selection], nom_fr="Mondial", nom_en="Worlds", debut=mois, precision="mois", type="competition"
    )
    creer_resultat(
        selection, joueur=joueur, rang=2, competition_fr="Afrique", competition_en="Africa", mois=date(2026, 3, 1)
    )
    creer_lien("s", str(selection.pk), "tk8")
    return Complete(selection, equipe, portrait, stage, mondial, jour, mois)
