from datetime import timedelta
from io import BytesIO
from itertools import count
from typing import Any

from django.utils import timezone
from PIL import Image as ImagePIL

from apps.images.models import Image
from apps.images.services import enregistrer_image
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.models import Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.selections.models import Echeance, Effectif, Resultat, Selection

_numeros = count(1)


def creer_selection(**champs: object) -> Selection:
    valeurs: dict[str, Any] = {
        "categorie": Selection.Categorie.OPEN,
        "saison": "2026–2027",
        "etat": Selection.Etat.PUBLIEE,
        "publiee_le": timezone.now() - timedelta(days=1),
        "slug": f"selection-{next(_numeros)}",
    } | champs
    if "jeu" not in valeurs:
        valeurs["jeu"] = creer_jeu()
    return Selection.objects.create(**valeurs)


def creer_ligne(selection: Selection, joueur: Joueur | None = None, **champs: object) -> Effectif:
    valeurs: dict[str, Any] = {"statut": Effectif.Statut.TITULAIRE, "ordre": selection.effectif.count()}
    return Effectif.objects.create(selection=selection, joueur=joueur or creer_joueur(), **(valeurs | champs))


def creer_echeance(selections: list[Selection], **champs: object) -> Echeance:
    valeurs: dict[str, Any] = {
        "nom_fr": f"Échéance {next(_numeros)}",
        "debut": timezone.localdate() + timedelta(days=30),
        "precision": Echeance.Precision.JOUR,
        "type": Echeance.Type.COMPETITION,
    }
    echeance = Echeance.objects.create(**(valeurs | champs))
    echeance.selections.set(selections)
    return echeance


def creer_resultat(selection: Selection, **champs: object) -> Resultat:
    valeurs: dict[str, Any] = {
        "rang": 1,
        "competition_fr": f"Compétition {next(_numeros)}",
        "mois": timezone.localdate().replace(day=1),
    }
    return Resultat.objects.create(selection=selection, **(valeurs | champs))


def creer_image() -> Image:
    tampon = BytesIO()
    ImagePIL.new("RGB", (32, 18), "gray").save(tampon, format="JPEG")
    return enregistrer_image(tampon.getvalue())
