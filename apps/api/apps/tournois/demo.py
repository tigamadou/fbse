"""Les tournois de démonstration, datés par rapport à une date de référence : le jour du chargement, ou celle donnée."""

from dataclasses import replace
from datetime import date, datetime, time, timedelta
from typing import NamedTuple
from zoneinfo import ZoneInfo

from django.utils import timezone

from apps.communautes import demo as demo_communautes
from apps.communautes.models import Communaute
from apps.images.demo import photo_demo
from apps.jeux import demo as demo_jeux
from apps.jeux.models import Jeu
from apps.lieux import demo as demo_lieux
from apps.lieux.models import Lieu
from apps.textes import demo as demo_textes_officiels
from apps.textes.models import Document
from apps.tournois import demo_textes
from apps.tournois.models import FUSEAU_DU_BENIN, Tournoi
from apps.tournois.services import DonneesEpreuve, DonneesTournoi, changer_statut, enregistrer_tournoi

Statut = Tournoi.Statut


class Exemple(NamedTuple):
    slug: str
    nom_fr: str
    nom_en: str
    jeux: tuple[str, ...]  # codes, le premier en tête
    debut: int  # en jours à partir de la date de référence
    fin: int
    lieu_fr: str
    lieu_en: str
    statut: Tournoi.Statut
    officiel: bool
    photo: int | None
    heure: int | None = None  # heure pleine, au Bénin
    places: int | None = None  # pour chaque jeu
    # Titulaires et remplaçants par team ; None : entre joueurs
    equipes: tuple[int, int] | None = None
    ouverture: int | None = None  # des inscriptions, en jours à partir de la référence


ETAPE_3 = "open-national-tekken-8-etape-3"

TOURNOIS = [
    Exemple(
        "open-national-tekken-8-etape-3",
        "Open National Tekken 8 — Étape 3",
        "Tekken 8 National Open — Stage 3",
        ("TK8",),
        0,
        1,
        "Palais des Sports, Cotonou",
        "Sports Palace, Cotonou",
        Statut.EN_COURS,
        True,
        2,
        heure=10,
        places=128,
    ),
    Exemple(
        "nuit-des-combattants",
        "Street Fighter 6 — Nuit des Combattants",
        "Street Fighter 6 — Fighters' Night",
        ("SF6", "TK8"),
        6,
        6,
        "Cyber Akpakpa, Cotonou",
        "Akpakpa Cyber Café, Cotonou",
        Statut.INSCRIPTIONS_OUVERTES,
        False,
        5,
        heure=14,
        places=32,
    ),
    Exemple(
        "coupe-du-benin-ea-fc-27",
        "Coupe du Bénin EA FC 27",
        "EA FC 27 Benin Cup",
        ("FC27",),
        14,
        15,
        "Stade de l'Amitié, Cotonou",
        "Friendship Stadium, Cotonou",
        Statut.INSCRIPTIONS_OUVERTES,
        True,
        3,
        heure=9,
        places=128,
    ),
    Exemple(
        "championnat-national-mlbb-saison-1",
        "Championnat national MLBB — Saison 1",
        "MLBB National Championship — Season 1",
        ("MLBB",),
        22,
        64,
        "En ligne",
        "Online",
        Statut.INSCRIPTIONS_OUVERTES,
        True,
        1,
        heure=15,
        places=16,
        equipes=(5, 1),
    ),
    Exemple(
        "clash-royale-parakou-cup",
        "Clash Royale Parakou Cup",
        "Clash Royale Parakou Cup",
        ("CR",),
        28,
        29,
        "Espace Jeunes, Parakou",
        "Youth Centre, Parakou",
        Statut.A_VENIR,
        False,
        4,
        heure=10,
        places=128,
        ouverture=10,
    ),
    Exemple(
        "efootball-ligue-atlantique",
        "eFootball Ligue Atlantique",
        "eFootball Atlantic League",
        ("eFB",),
        35,
        35,
        "Salle Pahou, Ouidah",
        "Pahou Hall, Ouidah",
        Statut.A_VENIR,
        True,
        2,
        heure=10,
        places=64,
    ),
    Exemple(
        "open-national-tekken-8-etape-2",
        "Open National Tekken 8 — Étape 2",
        "Tekken 8 National Open — Stage 2",
        ("TK8",),
        -7,
        -6,
        "Palais des Sports, Cotonou",
        "Sports Palace, Cotonou",
        Statut.TERMINE,
        True,
        None,
        heure=10,
        places=64,
    ),
    Exemple(
        "open-des-collines",
        "Open des Collines",
        "",
        ("eFB",),
        50,
        50,
        "Dassa-Zoumè",
        "",
        Statut.BROUILLON,
        False,
        None,
    ),
    # Ceux-ci remplissent la page de Tekken 8 ; les deux à venir commencent après le dernier annoncé ci-dessus,
    # l'accueil ne change donc pas
    Exemple(
        "open-national-tekken-8-etape-1",
        "Open National Tekken 8 — Étape 1",
        "Tekken 8 National Open — Stage 1",
        ("TK8",),
        -28,
        -27,
        "Palais des Sports, Cotonou",
        "Sports Palace, Cotonou",
        Statut.TERMINE,
        True,
        None,
        heure=10,
    ),
    Exemple(
        "tekken-cotonou-monthly-8",
        "Tekken Cotonou Monthly #8",
        "Tekken Cotonou Monthly #8",
        ("TK8",),
        -49,
        -49,
        "Cyber Akpakpa, Cotonou",
        "Akpakpa Cyber Café, Cotonou",
        Statut.TERMINE,
        False,
        None,
        heure=14,
    ),
    Exemple(
        "coupe-de-l-oueme-tekken",
        "Coupe de l'Ouémé Tekken",
        "Ouémé Tekken Cup",
        ("TK8",),
        -63,
        -63,
        "Porto-Novo",
        "Porto-Novo",
        Statut.TERMINE,
        False,
        None,
    ),
    Exemple(
        "tekken-cotonou-monthly-10",
        "Tekken Cotonou Monthly #10",
        "Tekken Cotonou Monthly #10",
        ("TK8",),
        49,
        49,
        "Cyber Akpakpa, Cotonou",
        "Akpakpa Cyber Café, Cotonou",
        Statut.INSCRIPTIONS_OUVERTES,
        False,
        4,
        heure=14,
        places=48,
    ),
    Exemple(
        "open-national-tekken-8-etape-4",
        "Open National Tekken 8 — Étape 4",
        "Tekken 8 National Open — Stage 4",
        ("TK8",),
        56,
        57,
        "Palais des Congrès, Parakou",
        "Conference Centre, Parakou",
        Statut.A_VENIR,
        True,
        5,
        heure=10,
        places=128,
        ouverture=10,
    ),
]

# Texte « lieu_fr » : nom du lieu de l'annuaire. Les autres textes ne désignent aucun lieu de la démonstration
LIEUX = {
    "Palais des Sports, Cotonou": "Palais des Sports",
    "Cyber Akpakpa, Cotonou": "Cyber Akpakpa",
    "Espace Jeunes, Parakou": "Espace Jeunes",
    "Salle Pahou, Ouidah": "Salle Pahou",
    "Palais des Congrès, Parakou": "Palais des Congrès",
}
EN_LIGNE = "En ligne"
# Textes libres : leur département ne se déduit d'aucun lieu
DEPARTEMENTS = {"Stade de l'Amitié, Cotonou": "littoral", "Porto-Novo": "oueme", "Dassa-Zoumè": "collines"}
# Slug du tournoi : code de son lien court ; les autres sont tirés au sort
CODES = {"open-national-tekken-8-etape-3": "otk3"}
# L'ordre des statuts, chacun atteignable depuis ses voisins
CHAINE = (Statut.BROUILLON, Statut.A_VENIR, Statut.INSCRIPTIONS_OUVERTES, Statut.EN_COURS, Statut.TERMINE)
# Slug du tournoi : slug de la communauté qui l'organise
COMMUNAUTES = {
    "tekken-cotonou-monthly-8": "tekken-cotonou",
    "tekken-cotonou-monthly-10": "tekken-cotonou",
}


def _amener(tournoi: Tournoi, voulu: Tournoi.Statut) -> None:
    """Un pas à la fois : le service ne saute pas de statut. Un annulé repasse d'abord par « à venir »."""
    if tournoi.statut == Statut.ANNULE:
        changer_statut(tournoi, Statut.A_VENIR)
    while tournoi.statut != voulu:
        rang = CHAINE.index(Statut(tournoi.statut))
        changer_statut(tournoi, CHAINE[rang + (1 if CHAINE.index(voulu) > rang else -1)])


def _epreuve(jeu: Jeu, exemple: Exemple) -> DonneesEpreuve:
    if exemple.equipes is None:
        return DonneesEpreuve(jeu=jeu, places=exemple.places)
    titulaires, remplacants = exemple.equipes
    return DonneesEpreuve(
        jeu=jeu, participants="teams", titulaires=titulaires, remplacants=remplacants, places=exemple.places
    )


def _completer_l_etape_3(donnees: DonneesTournoi) -> DonneesTournoi:
    veille = donnees.debut - timedelta(days=1)
    return replace(
        donnees,
        cloture_inscriptions=datetime.combine(veille, time(23, 59), tzinfo=ZoneInfo(FUSEAU_DU_BENIN)),
        etapes=demo_textes.ETAPES,
        points_reglement=demo_textes.POINTS,
        reglement=Document.objects.get(titre_fr=demo_textes.REGLEMENT),
        **demo_textes.PRESENTATION,
        **demo_textes.PRATIQUE,
    )


def charger(jour: date | None = None) -> None:
    """`jour` : la date de référence des écarts ; aujourd'hui sans elle."""
    demo_textes_officiels.charger()
    demo_jeux.charger()
    demo_lieux.charger()
    demo_communautes.charger()
    jeux = {jeu.code: jeu for jeu in Jeu.objects.all()}
    lieux = {texte: Lieu.objects.get(nom=nom) for texte, nom in LIEUX.items()}
    communautes = {slug: Communaute.objects.get(slug=communaute) for slug, communaute in COMMUNAUTES.items()}
    reference = jour or timezone.localdate()
    for exemple in TOURNOIS:
        en_ligne, lieu = exemple.lieu_fr == EN_LIGNE, lieux.get(exemple.lieu_fr)
        libre = not (en_ligne or lieu)
        donnees = DonneesTournoi(
            slug=exemple.slug,
            nom_fr=exemple.nom_fr,
            nom_en=exemple.nom_en,
            debut=reference + timedelta(days=exemple.debut),
            fin=reference + timedelta(days=exemple.fin),
            en_ligne=en_ligne,
            lieu_fr=exemple.lieu_fr if libre else "",
            lieu_en=exemple.lieu_en if libre else "",
            lieu_accueil=lieu,
            departement=DEPARTEMENTS[exemple.lieu_fr] if libre else "",
            communaute=communautes.get(exemple.slug),
            officiel=exemple.officiel,
            image=None if exemple.photo is None else photo_demo(exemple.photo),
            heure=None if exemple.heure is None else time(exemple.heure),
            ouverture_inscriptions=None if exemple.ouverture is None else reference + timedelta(days=exemple.ouverture),
            epreuves=[_epreuve(jeux[code], exemple) for code in exemple.jeux],
            code=CODES.get(exemple.slug),
        )
        if exemple.slug == ETAPE_3:
            donnees = _completer_l_etape_3(donnees)
        _amener(enregistrer_tournoi(donnees, Tournoi.objects.filter(slug=exemple.slug).first()), exemple.statut)
