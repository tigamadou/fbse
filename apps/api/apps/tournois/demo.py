"""Les tournois de démonstration, datés par rapport à une date de référence : le jour du chargement, ou celle donnée."""

from dataclasses import replace
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from django.utils import timezone

from apps.communautes import demo as demo_communautes
from apps.communautes.models import Communaute
from apps.images.demo import photo_demo
from apps.jeux import demo as demo_jeux
from apps.jeux.models import Jeu
from apps.lieux import demo as demo_lieux
from apps.lieux.models import Lieu
from apps.noyau.stockage import preparer_bucket
from apps.textes import demo as demo_textes_officiels
from apps.textes import demo_fichiers
from apps.textes.models import Document
from apps.textes.services import DonneesDocument, enregistrer_document, publier
from apps.tournois import demo_textes
from apps.tournois.demo_liste import TOURNOIS, Exemple
from apps.tournois.models import FUSEAU_DU_BENIN, Tournoi
from apps.tournois.services import DonneesEpreuve, DonneesTournoi, changer_statut, enregistrer_tournoi

Statut = Tournoi.Statut


ETAPE_3 = "open-national-tekken-8-etape-3"

# Texte « lieu_fr » : nom du lieu de l'annuaire. Les autres textes ne désignent aucun lieu de la démonstration
LIEUX = {
    "Palais des Sports, Cotonou": "Palais des Sports",
    "Cyber Akpakpa, Cotonou": "Cyber Akpakpa",
    "Espace Jeunes, Parakou": "Espace Jeunes",
    "Salle Pahou, Ouidah": "Salle Pahou",
    "Palais des Congrès, Parakou": "Palais des Congrès",
    "Espace Culturel, Abomey": "Espace Culturel",
    "Centre Songhaï, Porto-Novo": "Centre Songhaï",
}
EN_LIGNE = "En ligne"
# Textes libres : leur département ne se déduit d'aucun lieu
DEPARTEMENTS = {
    "Stade de l'Amitié, Cotonou": "littoral",
    "Porto-Novo": "oueme",
    "Dassa-Zoumè": "collines",
    "Cotonou": "littoral",
    "Ouidah": "atlantique",
    "Lokossa": "mono",
    "Abomey": "zou",
    "Natitingou": "atacora",
    "Parakou": "borgou",
}
# Slug du tournoi : code de son lien court ; les autres sont tirés au sort
CODES = {"open-national-tekken-8-etape-3": "otk3"}
# L'ordre des statuts, chacun atteignable depuis ses voisins
CHAINE = (Statut.BROUILLON, Statut.A_VENIR, Statut.INSCRIPTIONS_OUVERTES, Statut.EN_COURS, Statut.TERMINE)
# Slug du tournoi : slug de la communauté qui l'organise
COMMUNAUTES = {
    "tekken-cotonou-monthly-8": "tekken-cotonou",
    "tekken-cotonou-monthly-10": "tekken-cotonou",
    "girls-level-up-open": "girls-level-up",
    "ligue-en-ligne-clash-royale": "clash-royale-benin",
    "fgc-benin-finale": "fgc-benin",
}


def _parcourir(tournoi: Tournoi, voulu: Tournoi.Statut) -> None:
    """Un pas à la fois : le service ne saute pas de statut. Un annulé repasse d'abord par « à venir »."""
    if tournoi.statut == Statut.ANNULE:
        changer_statut(tournoi, Statut.A_VENIR)
    while tournoi.statut != voulu:
        rang = CHAINE.index(Statut(tournoi.statut))
        changer_statut(tournoi, CHAINE[rang + (1 if CHAINE.index(voulu) > rang else -1)])


def _amener(tournoi: Tournoi, exemple: Exemple) -> None:
    """« Annulé » est hors de la chaîne : il se pose depuis « à venir », avec ses phrases."""
    if exemple.statut != Statut.ANNULE:
        _parcourir(tournoi, exemple.statut)
        return
    if tournoi.statut != Statut.ANNULE:
        _parcourir(tournoi, Statut.A_VENIR)
    francais, anglais = exemple.annulation
    changer_statut(tournoi, Statut.ANNULE, annulation_fr=francais, annulation_en=anglais)


def _epreuve(jeu: Jeu, exemple: Exemple) -> DonneesEpreuve:
    if exemple.equipes is None:
        return DonneesEpreuve(jeu=jeu, places=exemple.places)
    titulaires, remplacants = exemple.equipes
    return DonneesEpreuve(
        jeu=jeu, participants="teams", titulaires=titulaires, remplacants=remplacants, places=exemple.places
    )


def _reglement() -> Document:
    """L'annexe des textes officiels, seule dont les tournois ont besoin : publier les quatorze à chaque chargement
    coûterait. Créée comme « textes.demo » la créerait, qui la laisse ensuite telle quelle.
    """
    document = Document.objects.filter(titre_fr=demo_textes.REGLEMENT).first()
    if document is not None:
        return document
    preparer_bucket()
    textes = demo_textes_officiels.DOCUMENTS
    famille, titre_fr, titre_en, version, adopte_le = next(t for t in textes if t[1] == demo_textes.REGLEMENT)
    rang = [titre for autre, titre, *_ in textes if autre == famille].index(titre_fr) + 1
    donnees = DonneesDocument(
        famille=famille, titre_fr=titre_fr, titre_en=titre_en, version=version, adopte_le=adopte_le, ordre=rang
    )
    return publier(enregistrer_document(donnees, demo_fichiers.pdf_demo(titre_fr)))


def _completer_l_etape_3(donnees: DonneesTournoi) -> DonneesTournoi:
    veille = donnees.debut - timedelta(days=1)
    presentation_fr, presentation_en = demo_textes.PRESENTATION
    accueil_fr, accueil_en = demo_textes.ACCUEIL
    materiel_fr, materiel_en = demo_textes.MATERIEL
    spectateurs_fr, spectateurs_en = demo_textes.SPECTATEURS
    return replace(
        donnees,
        cloture_inscriptions=datetime.combine(veille, time(23, 59), tzinfo=ZoneInfo(FUSEAU_DU_BENIN)),
        etapes=demo_textes.ETAPES,
        points_reglement=demo_textes.POINTS,
        reglement=_reglement(),
        presentation_fr=presentation_fr,
        presentation_en=presentation_en,
        accueil_fr=accueil_fr,
        accueil_en=accueil_en,
        materiel_fr=materiel_fr,
        materiel_en=materiel_en,
        spectateurs_fr=spectateurs_fr,
        spectateurs_en=spectateurs_en,
    )


def slugs() -> list[str]:
    return [exemple.slug for exemple in TOURNOIS]


def charger(jour: date | None = None) -> None:
    """`jour` : la date de référence des écarts ; aujourd'hui sans elle."""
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
            homologue=exemple.homologue,
            categorie=exemple.categorie,
            participation=exemple.participation,
            image=None if exemple.photo is None else photo_demo(exemple.photo),
            heure=None if exemple.heure is None else time(exemple.heure),
            ouverture_inscriptions=None if exemple.ouverture is None else reference + timedelta(days=exemple.ouverture),
            epreuves=[_epreuve(jeux[code], exemple) for code in exemple.jeux],
            code=CODES.get(exemple.slug),
        )
        if exemple.slug == ETAPE_3:
            donnees = _completer_l_etape_3(donnees)
        _amener(enregistrer_tournoi(donnees, Tournoi.objects.filter(slug=exemple.slug).first()), exemple)
