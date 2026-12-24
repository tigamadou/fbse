"""Institution de démonstration : personnes fictives, sans photo. Relançable : ce qui existe est rétabli."""

from datetime import date

from apps.federation.models import Commission, DateCle, Membre
from apps.federation.services import (
    DonneesCommission,
    DonneesDateCle,
    DonneesLigue,
    DonneesMembre,
    enregistrer_commission,
    enregistrer_date_cle,
    enregistrer_ligue,
    enregistrer_mandat,
    enregistrer_membre,
)

PERSONNE = "Prénom Nom"
MANDAT = (2025, 2029)

# (fonction, fonction en anglais, présentation, présentation en anglais), dans l'ordre d'affichage
MEMBRES = [
    (
        "Président",
        "President",
        "Ancien organisateur de tournois à Cotonou, à l'initiative de la fédération.",
        "Former tournament organiser in Cotonou and founder of the federation.",
    ),
    (
        "Vice-présidente",
        "Vice-President",
        "Chargée du développement territorial et des ligues.",
        "In charge of regional development and leagues.",
    ),
    (
        "Secrétaire général",
        "Secretary General",
        "Juriste, responsable des textes et de la conformité.",
        "Lawyer in charge of regulations and compliance.",
    ),
    (
        "Trésorière",
        "Treasurer",
        "Expert-comptable, gestion des subventions et partenariats.",
        "Chartered accountant managing grants and partnerships.",
    ),
    (
        "Directeur technique",
        "Technical Director",
        "Responsable des sélections nationales et du classement.",
        "Head of national teams and rankings.",
    ),
    (
        "Chargée des mineurs",
        "Safeguarding Officer",
        "Référente protection de l'enfance et prévention.",
        "Lead for child protection and prevention.",
    ),
]

# (nom, nom anglais, rôle, rôle anglais, description, description anglaise, nombre de membres)
COMMISSIONS = [
    (
        "Commission sportive",
        "Sports Commission",
        "Calendrier, homologation",
        "Calendar, approval",
        "Établit le calendrier, homologue les tournois communautaires et valide les résultats.",
        "Sets the calendar, approves community tournaments and validates results.",
        7,
    ),
    (
        "Commission d'arbitrage",
        "Refereeing Commission",
        "Formation des arbitres",
        "Referee training",
        "Forme et certifie les arbitres, désigne les officiels des compétitions nationales.",
        "Trains and certifies referees and appoints officials for national competitions.",
        5,
    ),
    (
        "Commission de discipline",
        "Disciplinary Commission",
        "Sanctions, recours",
        "Sanctions, appeals",
        "Instruit les signalements, prononce les sanctions, examine les recours en première instance.",
        "Investigates reports, issues sanctions and hears first-instance appeals.",
        5,
    ),
]

# (département, état, rôle du responsable ; vide : personne)
LIGUES = [
    ("alibori", "active", "president"),
    ("atacora", "en-creation", ""),
    ("atlantique", "active", "president"),
    ("borgou", "active", "president"),
    ("collines", "active", "president"),
    ("couffo", "en-creation", ""),
    ("donga", "en-creation", "correspondant"),
    ("littoral", "active", "president"),
    ("mono", "active", "president"),
    ("oueme", "active", "president"),
    ("plateau", "active", "president"),
    ("zou", "active", "president"),
]

# (mois, titre, titre anglais, texte, texte anglais)
DATES_CLES = [
    (
        date(2024, 5, 1),
        "Fondation",
        "Founding",
        "Assemblée constitutive à Cotonou, dépôt des statuts.",
        "Constituent assembly in Cotonou and filing of the statutes.",
    ),
    (
        date(2024, 11, 1),
        "Agrément ministériel",
        "Ministry approval",
        "Reconnaissance comme fédération sportive nationale.",
        "Recognition as a national sports federation.",
    ),
    (
        date(2025, 3, 1),
        "Première AG élective",
        "First elective general assembly",
        "Élection du bureau exécutif pour 2025–2029.",
        "Election of the executive board for 2025–2029.",
    ),
    (
        date(2025, 6, 1),
        "Affiliation internationale",
        "International affiliation",
        "Admission dans les instances internationales et africaines (démo).",
        "Admission to international and African bodies (demo).",
    ),
    (
        date(2025, 12, 1),
        "Premier championnat national",
        "First national championship",
        "Finales des premiers titres nationaux à Cotonou.",
        "Finals of the first national titles in Cotonou.",
    ),
    (
        date(2026, 9, 1),
        "Règlement sportif 2027",
        "2027 sporting rules",
        "Harmonisation des formats sur tous les titres officiels.",
        "Formats harmonised across all official titles.",
    ),
]


def _charger_membres() -> None:
    for ordre, (fonction_fr, fonction_en, presentation_fr, presentation_en) in enumerate(MEMBRES, start=1):
        donnees = DonneesMembre(
            nom=PERSONNE,
            fonction_fr=fonction_fr,
            fonction_en=fonction_en,
            presentation_fr=presentation_fr,
            presentation_en=presentation_en,
            ordre=ordre,
        )
        enregistrer_membre(donnees, Membre.objects.filter(fonction_fr=fonction_fr).first())


def _charger_commissions() -> None:
    for ordre, (nom_fr, nom_en, role_fr, role_en, description_fr, description_en, membres) in enumerate(
        COMMISSIONS, start=1
    ):
        donnees = DonneesCommission(
            nom_fr=nom_fr,
            nom_en=nom_en,
            role_fr=role_fr,
            role_en=role_en,
            description_fr=description_fr,
            description_en=description_en,
            presidence=PERSONNE,
            membres=membres,
            ordre=ordre,
        )
        enregistrer_commission(donnees, Commission.objects.filter(nom_fr=nom_fr).first())


def _charger_ligues() -> None:
    for departement, etat, role in LIGUES:
        responsable = PERSONNE if role else ""
        enregistrer_ligue(DonneesLigue(departement=departement, etat=etat, responsable=responsable, role=role))


def _charger_dates_cles() -> None:
    for mois, titre_fr, titre_en, texte_fr, texte_en in DATES_CLES:
        donnees = DonneesDateCle(
            mois=mois, titre_fr=titre_fr, titre_en=titre_en, texte_fr=texte_fr, texte_en=texte_en
        )
        enregistrer_date_cle(donnees, DateCle.objects.filter(mois=mois).first())


def charger() -> None:
    enregistrer_mandat(*MANDAT)
    _charger_membres()
    _charger_commissions()
    _charger_ligues()
    _charger_dates_cles()
