"""Lieux de démonstration (spec 3c, § 13). Relançable : un lieu est retrouvé par son nom.

Quatre lieux de la maquette existent vraiment : ni contact, ni homologation, ni coordonnées pour eux. Tous les autres
renseignements sont inventés.

La date d'accord n'est posée qu'à la création : un lieu existant garde la sienne, ou n'en a plus si son contact change.
Une même commande charge les lieux plusieurs fois, et un second passage ne doit rien dater (spec 3c, § 17, « Dates
effacées »).
"""

from dataclasses import replace
from datetime import date
from itertools import cycle

from apps.images.demo import NUMEROS, photo_demo
from apps.lieux.models import Lieu
from apps.lieux.services import DonneesLieu, DonneesPhoto, enregistrer_lieu

E = Lieu.Equipement
ADRESSE_A_CONFIRMER = "Adresse à confirmer (démonstration)"
ACCORD = date(2026, 12, 1)

CYBER_AKPAKPA = DonneesLieu(
    nom="Cyber Akpakpa",
    adresse="Rue 1.024, quartier Sègbèya, Akpakpa",
    ville="Cotonou",
    departement="littoral",
    latitude=6.3604,
    longitude=2.4632,
    homologue=True,
    capacite=80,
    postes=24,
    equipements=(E.PC, E.CONSOLES, E.ECRANS_144, E.STICKS, E.VIDEOPROJECTEUR),
    detail_postes_fr="16 PS5, 8 PC",
    detail_postes_en="16 PS5, 8 PCs",
    precision_equipements_fr="Écrans 27″, sticks arcade sur demande",
    precision_equipements_en="27″ screens, arcade sticks on request",
    connexion_fr="Fibre 200 Mb/s · secours 4G",
    connexion_en="200 Mb/s fibre · 4G backup",
    accessibilite_fr="Rez-de-chaussée, accès fauteuil",
    accessibilite_en="Ground floor, wheelchair access",
    horaires_fr="Lun.–sam. 9 h – 23 h · dim. 14 h – 22 h",
    horaires_en="Mon–Sat 9 am – 11 pm · Sun 2 pm – 10 pm",
    responsable_nom="Responsable Akpakpa (démo)",
    responsable_telephone="+229 01 00 00 00 01",
    responsable_courriel="contact@cyber-akpakpa.example",
    accord_le=ACCORD,
    code="akp",
)

# Chaque lieu et son nombre de photos. Les deux « Fictif » portent les publiés au-delà d'une page de 12
LIEUX = (
    (CYBER_AKPAKPA, 12),
    (
        DonneesLieu(
            nom="Palais des Sports",
            adresse=ADRESSE_A_CONFIRMER,
            ville="Cotonou",
            departement="littoral",
            capacite=2000,
            postes=32,
            equipements=(E.SCENE, E.DIFFUSION, E.VIDEOPROJECTEUR, E.SECOURS),
        ),
        1,
    ),
    (
        DonneesLieu(
            nom="Institut Français",
            adresse=ADRESSE_A_CONFIRMER,
            ville="Cotonou",
            departement="littoral",
            capacite=300,
            postes=20,
            equipements=(E.SCENE, E.CLIMATISATION),
        ),
        1,
    ),
    (
        DonneesLieu(
            nom="Centre Songhaï",
            adresse=ADRESSE_A_CONFIRMER,
            ville="Porto-Novo",
            departement="oueme",
            capacite=250,
            postes=16,
            equipements=(E.CONSOLES, E.SECOURS),
        ),
        1,
    ),
    (
        DonneesLieu(
            nom="Salle Pahou",
            adresse="Rue 12, quartier de la Gare (démonstration)",
            ville="Ouidah",
            departement="atlantique",
            homologue=True,
            capacite=120,
            postes=12,
            equipements=(E.CONSOLES, E.STICKS),
            responsable_nom="Responsable Pahou (démo)",
            responsable_telephone="+229 01 00 00 00 02",
        ),
        2,
    ),
    (
        DonneesLieu(
            nom="Espace Culturel",
            adresse="Avenue des Arts (démonstration)",
            ville="Abomey",
            departement="zou",
            capacite=150,
            postes=10,
            equipements=(E.CONSOLES, E.SCENE),
        ),
        1,
    ),
    (
        DonneesLieu(
            nom="Maison des Jeunes",
            adresse="Carrefour des Collines (démonstration)",
            ville="Dassa-Zoumè",
            departement="collines",
            capacite=100,
            postes=8,
            equipements=(E.PC, E.VIDEOPROJECTEUR),
            accueille_tournois=False,
        ),
        1,
    ),
    (
        DonneesLieu(
            nom="Espace Jeunes",
            adresse="Rue du Marché (démonstration)",
            ville="Parakou",
            departement="borgou",
            capacite=180,
            postes=14,
            equipements=(E.PC, E.CONSOLES, E.CLIMATISATION),
        ),
        1,
    ),
    (
        DonneesLieu(
            nom="Palais des Congrès",
            adresse=ADRESSE_A_CONFIRMER,
            ville="Parakou",
            departement="borgou",
            capacite=800,
            postes=24,
            equipements=(E.SCENE, E.DIFFUSION, E.CLIMATISATION),
        ),
        1,
    ),
    (
        DonneesLieu(
            nom="Cyber Peaks",
            adresse="Quartier des Cascades (démonstration)",
            ville="Natitingou",
            departement="atacora",
            capacite=60,
            postes=8,
            equipements=(E.PC, E.ECRANS_144),
            # En français seulement : le cas du repli de langue
            horaires_fr="Tous les jours 10 h – 22 h",
            responsable_telephone="+229 01 00 00 00 03",
            accord_le=ACCORD,
        ),
        1,
    ),
    (
        DonneesLieu(
            nom="Arène Fictive (démo)",
            adresse="Boulevard Imaginaire (démonstration)",
            ville="Cotonou",
            departement="littoral",
            capacite=500,
            postes=40,
            equipements=(E.PC, E.SCENE, E.DIFFUSION),
        ),
        1,
    ),
    (
        DonneesLieu(
            nom="Foyer Fictif (démo)",
            adresse="Rue Inventée (démonstration)",
            ville="Bohicon",
            departement="zou",
            capacite=40,
            postes=6,
            equipements=(E.CONSOLES,),
        ),
        1,
    ),
    (
        DonneesLieu(
            nom="Complexe multisports et culturel intercommunal des jeunes de la vallée (démo)",
            adresse=(
                "Lot 248, troisième rue à droite après le grand carrefour, derrière l'ancien marché central, "
                "quartier de la Vallée (démonstration)"
            ),
            ville="Cotonou",
            departement="littoral",
        ),
        0,
    ),
    (
        DonneesLieu(
            nom="Salle fermée (démo)",
            adresse="Impasse Close (démonstration)",
            ville="Lokossa",
            departement="mono",
            publie=False,
            code="cache",
        ),
        1,
    ),
)

VUES = (("Salle principale", "Main room"), ("Postes PS5", "PS5 stations"), ("Façade", "Front"), ("Scène", "Stage"))


def _descriptions(nom: str, nombre: int) -> list[tuple[str, str]]:
    if nom == CYBER_AKPAKPA.nom:
        suite = range(len(VUES) + 1, nombre + 1)
        return [*VUES, *((f"Vue {n} de la salle", f"View {n} of the room") for n in suite)]
    return [(f"{nom}, vue {n}", f"{nom}, view {n}") for n in range(1, nombre + 1)]


def charger() -> None:
    numeros = cycle(NUMEROS)
    for donnees, nombre in LIEUX:
        photos = [
            DonneesPhoto(image=photo_demo(next(numeros)), description_fr=fr, description_en=en)
            for fr, en in _descriptions(donnees.nom, nombre)
        ]
        existant = Lieu.objects.filter(nom=donnees.nom).first()
        accord_le = donnees.accord_le if existant is None else existant.accord_le
        enregistrer_lieu(replace(donnees, photos=photos, accord_le=accord_le), existant)
