"""Les textes longs de l'Étape 3, d'après la maquette « Tournoi » (écran 2a)."""

from apps.tournois.services import DonneesEtape

PRESENTATION = {
    "presentation_fr": (
        "Troisième étape du circuit national Tekken 8. Ouverte à tous les joueurs référencés dans la base FBSE, "
        "à partir de 13 ans. Les points obtenus comptent pour le classement national et la sélection aux "
        "Championnats d'Afrique 2027."
    ),
    "presentation_en": (
        "Third stage of the national Tekken 8 circuit. Open to every player listed in the FBSE database, aged 13 "
        "and over. Points count towards the national ranking and the selection for the 2027 African Championships."
    ),
}
PRATIQUE = {
    "accueil_fr": "9 h 00 – 9 h 45",
    "accueil_en": "9:00 – 9:45 am",
    "materiel_fr": "24 postes PS5 fournis",
    "materiel_en": "24 PS5 stations provided",
    "spectateurs_fr": "Entrée libre et gratuite",
    "spectateurs_en": "Free entry",
}
ETAPES = (
    DonneesEtape(
        titre_fr="Poules",
        titre_en="Pools",
        phrase_fr="16 poules de 8, round robin, BO3. Les deux premiers se qualifient.",
        phrase_en="16 pools of 8, round robin, BO3. The top two qualify.",
        horaire_fr="10 h 00 – 13 h 30",
        horaire_en="10:00 am – 1:30 pm",
    ),
    DonneesEtape(
        titre_fr="Élimination double",
        titre_en="Double elimination",
        phrase_fr="Tableau de 32, gagnants et perdants, BO3.",
        phrase_en="Bracket of 32, winners and losers, BO3.",
        horaire_fr="14 h 00 – 18 h 00",
        horaire_en="2:00 – 6:00 pm",
    ),
    DonneesEtape(
        titre_fr="Grande finale",
        titre_en="Grand final",
        phrase_fr="BO5, remise à zéro du tableau si le finaliste des perdants l'emporte.",
        phrase_en="BO5, with a bracket reset if the losers' finalist wins.",
        horaire_fr="18 h 30",
        horaire_en="6:30 pm",
    ),
)
POINTS = (
    {
        "fr": "Version du jeu à jour, paramètres de tournoi FBSE. Personnages DLC autorisés.",
        "en": "Up-to-date game version, FBSE tournament settings. DLC characters allowed.",
    },
    {
        "fr": "Check-in obligatoire sur place, avec pièce d'identité ou carte scolaire.",
        "en": "Mandatory on-site check-in, with an ID or a school card.",
    },
    {
        "fr": "Manettes et sticks personnels autorisés, contrôlés par l'arbitre.",
        "en": "Personal pads and arcade sticks allowed, checked by the referee.",
    },
    {
        "fr": "Tout retard de plus de 10 minutes au premier match entraîne la disqualification.",
        "en": "Being more than 10 minutes late to your first match means disqualification.",
    },
)
# Le titre français du document des textes officiels
REGLEMENT = "Annexe 1 — Tekken 8"
