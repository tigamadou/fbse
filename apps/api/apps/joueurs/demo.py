"""Joueurs fictifs de démonstration. Relançable : chacun est retrouvé par son adresse."""

from datetime import date

from django.utils.text import slugify

from apps.images.demo import photo_demo
from apps.jeux import demo as demo_jeux
from apps.jeux.models import Jeu
from apps.joueurs.models import Joueur
from apps.joueurs.services import DonneesJoueur, enregistrer_joueur

PSEUDOS = [
    # Ceux des sélections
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
    # Ceux des maquettes, puis le manager
    "Agossou",
    "Azonhiho",
    "Bossou",
    "Codjo",
    "Dah_Fist",
    "Gandaho",
    "Gbèto",
    "Kéké",
    "LuluCR",
    "RoiDuDahomey",
    "Tchokpon",
    "Nonvidé",
    # Cas limites
    "Sans_Age",
    "Masque_Demo",
    "Double_Jeu",
    "Retour_Demo",
]
# Ceux des Jeunes, un joueur seulement marqué, et un d'âge inconnu
MINEURS = {"Dossou_FC", "Mini_Striker", "Kiki229", "Lys", "Sans_Age"}
MASQUES = {"Masque_Demo"}
PHOTOS = {"Dossou_FC": 3}

DEPARTEMENTS = {
    "zou": ("Agossou", "RoiDuDahomey"),
    "atlantique": ("Ayaba", "Codjo", "LuluCR", "Tchokpon"),
    "donga": ("Azonhiho",),
    "collines": ("Bossou", "Dah_Fist", "Gandaho"),
    "littoral": ("Dossou_FC", "Hadoken229", "Kéké", "Kpakpato", "Maxi10"),
    "couffo": ("Fifamè",),
    "borgou": ("Gbèto", "Double_Jeu"),
    "mono": ("Mawuena",),
    "oueme": ("Sèna", "Zangbéto", "Retour_Demo"),
}

# La liste complète des jeux de chacun, dans l'ordre : les passages n'y ajoutent rien
JEUX = {
    ("tekken-8",): (
        "Agossou",
        "Azonhiho",
        "Dah_Fist",
        "Gbèto",
        "Mawuena",
        "Zangbéto",
        "Yémalin",
        "Retour_Demo",
    ),
    ("tekken-8", "street-fighter-6"): ("Ayaba", "Kpakpato"),
    ("street-fighter-6", "tekken-8"): ("Hadoken229", "Sèna"),
    ("street-fighter-6", "clash-royale"): ("Fifamè",),
    ("street-fighter-6",): ("Sika",),
    ("ea-fc-27",): ("Codjo", "Dossou_FC", "Maxi10", "Akpovi", "Coffi_FC", "Sans_Age"),
    ("ea-fc-27", "tekken-8"): ("Kéké",),
    ("tekken-8", "ea-fc-27"): ("Tchokpon",),
    ("efootball",): ("Bossou", "Gandaho", "Koffi_eF"),
    ("clash-royale",): ("LuluCR", "RoiDuDahomey", "Agbo", "Reine_CR", "Ablawa", "Lys"),
    ("mlbb",): ("Lokossa", "Tundé", "Nado", "Gbèmi", "Ras_B", "Masque_Demo"),
    ("mlbb", "tekken-8"): ("Double_Jeu",),
}

# Inventés ; les autres n'ont pas de nom : les mineurs, et Mawuena, joueur affichable dont le nom n'est pas saisi
NOMS = {
    "Zangbéto": ("Arnaud", "Kpadonou"),
    "Kpakpato": ("Rodrigue", "Ahouansou"),
    "Ayaba": ("Marie-Bénédicte Oluwaféyisayo Houéfa", "Hounkpatin-Tossavi N'Tcha-Kpodjinou"),
    "Sèna": ("Prisca", "Adjovi"),
    "Hadoken229": ("Boris", "Houngbo"),
    "Sika": ("Nadège", "Tossou"),
    "Agbo": ("Wilfried", "Sossou"),
    "Maxi10": ("Maxime", "Dégbey"),
    "Akpovi": ("Romaric", "Houessou"),
    "Yémalin": ("Fabrice", "Hounkpè"),
    "Coffi_FC": ("Romaric", "Houessou"),
    "Lokossa": ("Serge", "Kakpo"),
    "Fifamè": ("Grâce", "Allagbé"),
    "Tundé": ("Landry", "Akakpo"),
    "Nado": ("Hermann", "Zannou"),
    "Gbèmi": ("Crespin", "Dansou"),
    "Ras_B": ("Rachid", "Orou"),
    "Reine_CR": ("Carine", "Quenum"),
    "Ablawa": ("Mireille", "Houéto"),
    "Koffi_eF": ("Aristide", "Koudjo"),
    "Agossou": ("Pascal", "Ahouandjinou"),
    "Azonhiho": ("Ismaël", "Sanni"),
    "Bossou": ("Cédric", "Gnonlonfoun"),
    "Codjo": ("Aurel", "Tokpo"),
    "Dah_Fist": ("Judicaël", "Adéchian"),
    "Gandaho": ("Romuald", "Assogba"),
    "Gbèto": ("Euloge", "Chabi"),
    "Kéké": ("Steeve", "Hounnou"),
    "LuluCR": ("Lucrèce", "Amoussou"),
    "RoiDuDahomey": ("Olivier", "Aïzan"),
    "Tchokpon": ("Marius", "Loko"),
    "Nonvidé": ("Sandrine", "Hessou"),
    "Masque_Demo": ("Gildas", "Vodounon"),
    "Double_Jeu": ("Armel", "Kassa"),
    "Retour_Demo": ("Brice", "Tamou"),
}

DEPUIS = {"Kpakpato": date(2025, 3, 1)}
GAMERTAGS = {
    "Kpakpato": [("PlayStation", "Kpakpato_229"), ("Steam", "kpakpato"), ("Tekken ID", "4fQ2-Xk9m")],
}


def charger() -> None:
    demo_jeux.charger()
    jeux = {jeu.slug: jeu for jeu in Jeu.objects.all()}
    departements = {pseudo: cle for cle, pseudos in DEPARTEMENTS.items() for pseudo in pseudos}
    listes = {pseudo: [jeux[slug] for slug in slugs] for slugs, pseudos in JEUX.items() for pseudo in pseudos}
    for pseudo in PSEUDOS:
        numero = PHOTOS.get(pseudo)
        prenom, nom = NOMS.get(pseudo, ("", ""))
        donnees = DonneesJoueur(
            pseudo=pseudo,
            prenom=prenom,
            nom=nom,
            mineur=pseudo in MINEURS,
            masque=pseudo in MASQUES,
            image=None if numero is None else photo_demo(numero),
            departement=departements.get(pseudo, ""),
            jeux=listes.get(pseudo, []),
            gamertags=[
                {"plateforme": plateforme, "identifiant": identifiant}
                for plateforme, identifiant in GAMERTAGS.get(pseudo, [])
            ],
            depuis=DEPUIS.get(pseudo),
        )
        enregistrer_joueur(donnees, Joueur.objects.filter(slug=slugify(pseudo)).first())
