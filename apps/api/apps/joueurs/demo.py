"""Joueurs fictifs des sélections de démonstration. Relançable : chacun est retrouvé par son adresse."""

from django.utils.text import slugify

from apps.images.demo import photo_demo
from apps.joueurs.models import Joueur
from apps.joueurs.services import DonneesJoueur, enregistrer_joueur

PSEUDOS = [
    "Zangbéto",
    "Kpakpato",
    "Ayaba",
    "Mawuena",
    "Sèna",
    "Hadoken229",
    "Sika",
    "Agbo",
    "Maxi10",
    "Akpovi",
    "Yémalin",
    "Coffi_FC",
    "Dossou_FC",
    "Mini_Striker",
    "Kiki229",
    "Lokossa",
    "Fifamè",
    "Tundé",
    "Nado",
    "Gbèmi",
    "Ras_B",
    "Reine_CR",
    "Ablawa",
    "Lys",
    "Koffi_eF",
]
# Ceux des Jeunes, et un joueur seulement marqué
MINEURS = {"Dossou_FC", "Mini_Striker", "Kiki229", "Lys"}
PHOTOS = {"Dossou_FC": 3}


def charger() -> None:
    for pseudo in PSEUDOS:
        numero = PHOTOS.get(pseudo)
        donnees = DonneesJoueur(
            pseudo=pseudo,
            mineur=pseudo in MINEURS,
            masque=False,
            image=None if numero is None else photo_demo(numero),
        )
        enregistrer_joueur(donnees, Joueur.objects.filter(slug=slugify(pseudo)).first())
