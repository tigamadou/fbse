"""Articles fictifs de la démonstration, tirés des maquettes. Textes anglais à relire avant la mise en ligne."""

from typing import NamedTuple

from apps.actualites.models import Article

Categorie = Article.Categorie
Bloc = dict[str, object]

# Description de chaque photo de démonstration, par numéro
DESCRIPTIONS = {
    1: ("Une arène dans la nuit, éclairée par les écrans et les téléphones du public.",
        "An arena at night, lit by the screens and the crowd's phones."),
    2: ("Des joueurs assis côte à côte, manette en main, devant leurs écrans.",
        "Players sitting side by side, controllers in hand, facing their screens."),
    3: ("Un joueur casqué, vu de dos, devant son écran dans un salon.",
        "A player wearing a headset, seen from behind, at his screen in an expo hall."),
    4: ("Cinq joueurs en tenue noire posent dans une cour en béton.",
        "Five players dressed in black posing in a concrete courtyard."),
    5: ("Le public assis face à la scène et à un écran géant.",
        "The audience seated facing the stage and a giant screen."),
}  # fmt: skip


class Exemple(NamedTuple):
    # Jour de publication ; None : brouillon
    le: str | None
    categorie: str
    titre_fr: str
    titre_en: str
    chapo_fr: str
    chapo_en: str
    texte_fr: str
    texte_en: str
    photo: int | None
    vedette: bool = False


def paragraphe(*segments: str | dict[str, object]) -> Bloc:
    return {"type": "paragraphe", "texte": [{"texte": s} if isinstance(s, str) else s for s in segments]}


def intertitre(niveau: int, texte: str) -> Bloc:
    return {"type": "intertitre", "niveau": niveau, "texte": texte}


def _tableau(colonnes: tuple[str, str, str, str], remplacant: str) -> Bloc:
    lignes = [
        ["1", "Zangbéto", "Ouémé", "1 284"],
        ["2", "Kpakpato", "Littoral", "1 210"],
        ["3", "Ayaba", "Atlantique", "917"],
        ["4", "Mawuena", "Mono", "804"],
        ["5", f"Sèna ({remplacant})", "Ouémé", "788"],
    ]
    alignements = ("gauche", "gauche", "gauche", "droite")
    return {
        "type": "tableau",
        "colonnes": [{"titre": t, "alignement": a} for t, a in zip(colonnes, alignements, strict=True)],
        "lignes": lignes,
    }


# Article complet de l'écran 30a : les six types de blocs et les trois styles
SELECTION = Exemple(
    "2026-10-02",
    Categorie.SELECTION,
    "La sélection Tekken dévoilée pour les Championnats d'Afrique",
    "Tekken squad unveiled for the African Championships",
    "Quatre titulaires et un remplaçant, désignés à partir du classement national arrêté au 30 septembre, défendront "
    "les couleurs du Bénin en février.",
    "Four starters and one substitute, picked from the national ranking as of 30 September, will represent Benin in "
    "February.",
    "",
    "",
    1,
    True,
)
LEGENDE_SELECTION = (
    "Les sélectionnés lors du stage de septembre au Palais des Sports.",
    "The selected players at the September training camp at the Sports Palace.",
)
CODE_SELECTION = "sel-tk"
TOURNOI_SELECTION = "open-national-tekken-8-etape-3"
PHOTO_DU_CORPS = 3


def corps_selection_fr(image: int) -> list[Bloc]:
    return [
        paragraphe(
            "La commission sportive a publié mardi la liste des joueurs retenus pour représenter le Bénin aux ",
            {"texte": "Championnats d'Afrique de l'esport", "italique": True},
            ", épreuve Tekken 8. Conformément au règlement, les quatre premiers du classement national à la date de "
            "clôture sont sélectionnés d'office.",
        ),
        intertitre(2, "Une liste issue du classement"),
        paragraphe(
            {"texte": "Zangbéto", "gras": True},
            " (Ouémé), Kpakpato (Littoral), Ayaba (Atlantique) et Mawuena (Mono) occupent les quatre premières places "
            "au terme des deux premières étapes du circuit. Sèna, cinquième, est désigné remplaçant par le "
            "sélectionneur.",
        ),
        {
            "type": "citation",
            "texte": [
                {"texte": "« Personne n'a été choisi sur dossier. Le classement est public, la méthode aussi. »"}
            ],
            "auteur": "Directeur technique national",
        },
        intertitre(3, "Le programme de préparation"),
        {
            "type": "liste",
            "numerotee": False,
            "elements": [
                [{"texte": "Stage national du 15 au 17 novembre au Palais des Sports"}],
                [{"texte": "Deux matchs amicaux en ligne contre la Côte d'Ivoire et le Sénégal"}],
                [{"texte": "Participation à l'étape 4 du circuit à Parakou"}],
            ],
        },
        _tableau(("Rang", "Joueur", "Département", "Points"), "remplaçant"),
        {
            "type": "image",
            "image": image,
            "description": DESCRIPTIONS[PHOTO_DU_CORPS][0],
            "legende": "Zangbéto, finaliste des Championnats d'Afrique 2026, sera le leader de la sélection.",
            "credit": "",
        },
        paragraphe(
            "La liste reste susceptible de recours pendant sept jours auprès de la commission de discipline, "
            "conformément à l'article 14 du ",
            {"texte": "règlement sportif", "lien": "/actualites"},
            ".",
        ),
    ]


def corps_selection_en(image: int) -> list[Bloc]:
    return [
        paragraphe(
            "On Tuesday the sports committee published the list of players chosen to represent Benin at the ",
            {"texte": "African Esports Championships", "italique": True},
            ", Tekken 8 event. Under the rules, the top four of the national ranking on the closing date are selected "
            "automatically.",
        ),
        intertitre(2, "A list drawn from the ranking"),
        paragraphe(
            {"texte": "Zangbéto", "gras": True},
            " (Ouémé), Kpakpato (Littoral), Ayaba (Atlantique) and Mawuena (Mono) hold the first four places after the "
            "first two stages of the circuit. Sèna, fifth, has been named substitute by the coach.",
        ),
        {
            "type": "citation",
            "texte": [{"texte": "“Nobody was picked on reputation. The ranking is public, and so is the method.”"}],
            "auteur": "National technical director",
        },
        intertitre(3, "The preparation programme"),
        {
            "type": "liste",
            "numerotee": False,
            "elements": [
                [{"texte": "National training camp from 15 to 17 November at the Sports Palace"}],
                [{"texte": "Two online friendlies against Côte d'Ivoire and Senegal"}],
                [{"texte": "Taking part in stage 4 of the circuit in Parakou"}],
            ],
        },
        _tableau(("Rank", "Player", "Department", "Points"), "substitute"),
        {
            "type": "image",
            "image": image,
            "description": DESCRIPTIONS[PHOTO_DU_CORPS][1],
            "legende": "Zangbéto, finalist of the 2026 African Championships, will lead the squad.",
            "credit": "",
        },
        paragraphe(
            "The list can be appealed to the disciplinary committee for seven days, under article 14 of the ",
            {"texte": "sporting regulations", "lien": "/actualites"},
            ".",
        ),
    ]


# Publiés, des plus récents aux plus anciens ; puis le brouillon, le futur et le retiré
ARTICLES = [
    Exemple(
        "2026-10-05",
        Categorie.COMPETITION,
        "Kpakpato remporte l'étape 2 du circuit Tekken",
        "Kpakpato wins stage 2 of the Tekken circuit",
        "Revanche sur Zangbéto en grande finale, 3–2, devant 400 spectateurs.",
        "Revenge over Zangbéto in the grand final, 3–2, in front of 400 spectators.",
        "Mené 2–0, Kpakpato a changé de personnage et remporté les trois manches suivantes.",
        "Trailing 2–0, Kpakpato switched characters and took the next three games.",
        2,
    ),
    Exemple(
        "2026-09-29",
        Categorie.COMPETITION,
        "La Coupe du Bénin EA FC 27 ouvre ses inscriptions",
        "Registration opens for the EA FC 27 Benin Cup",
        "128 places, poules à Cotonou le 24 octobre, finale télévisée.",
        "128 places, group stage in Cotonou on 24 October, televised final.",
        "Les inscriptions se font auprès des associations affiliées jusqu'au 18 octobre.",
        "Entries are taken by affiliated associations until 18 October.",
        3,
    ),
    Exemple(
        "2026-09-28",
        Categorie.INSTITUTION,
        "Assemblée générale : le règlement sportif 2027 adopté",
        "General assembly adopts the 2027 sporting regulations",
        "Le texte entre en vigueur au 1er janvier et harmonise les formats sur les six titres.",
        "The text takes effect on 1 January and aligns formats across all six titles.",
        "Les délégués des associations l'ont adopté après deux heures de débat sur les forfaits.",
        "Association delegates adopted it after a two-hour debate on forfeits.",
        5,
        True,
    ),
    Exemple(
        "2026-09-21",
        Categorie.COMMUNAUTE,
        "Le Borgou ouvre sa ligue départementale",
        "Borgou launches its departmental league",
        "Parakou accueillera trois étapes officielles d'ici la fin de la saison.",
        "Parakou will host three official stages before the end of the season.",
        "La première étape se jouera à l'Espace Jeunes, avec des inscriptions sur place.",
        "The first stage will be played at the Youth Centre, with registration on site.",
        1,
        True,
    ),
    Exemple(
        "2026-09-18",
        Categorie.COMPETITION,
        "Coupe du Bénin EA FC 27 : 128 places à prendre",
        "EA FC 27 Benin Cup: 128 places up for grabs",
        "Le tableau complet sera tiré au sort à la clôture des inscriptions.",
        "The full bracket will be drawn when registration closes.",
        "Les têtes de série sont désignées d'après le classement de la saison passée.",
        "Seeds are set according to last season's ranking.",
        3,
        True,
    ),
    Exemple(
        "2026-09-15",
        Categorie.SELECTION,
        "Stage national : 12 joueurs convoqués",
        "National training camp: 12 players called up",
        "Trois jours de préparation au Palais des Sports avant les échéances africaines.",
        "Three days of preparation at the Sports Palace ahead of the African fixtures.",
        "L'encadrement y travaillera les formats par équipes et la préparation mentale.",
        "Staff will work on team formats and mental preparation.",
        4,
        True,
    ),
    Exemple(
        "2026-09-12",
        Categorie.INSTITUTION,
        "Rejoindre la FBSE : l'adhésion passe en ligne",
        "Joining the FBSE: membership goes online",
        "Joueurs et associations pourront déposer leur dossier sans se déplacer.",
        "Players and associations will be able to apply without travelling.",
        "Le secrétariat répondra à chaque demande dans un délai de dix jours.",
        "The secretariat will answer every application within ten days.",
        2,
        True,
    ),
    Exemple(
        "2026-09-08",
        Categorie.COMMUNAUTE,
        "Girls Level Up lance un tournoi féminin mensuel",
        "Girls Level Up launches a monthly women's tournament",
        "Première édition Clash Royale et SF6 au Cyber Akpakpa.",
        "First edition on Clash Royale and SF6 at the Akpakpa Cyber Café.",
        "Le tournoi est ouvert aux débutantes, avec du matériel prêté sur place.",
        "Beginners are welcome, with equipment lent on site.",
        None,
    ),
    # Volontairement non traduit
    Exemple(
        "2026-09-05",
        Categorie.COMPETITION,
        "Ligue du Littoral : la sixième journée en résumé",
        "",
        "Trois rencontres décidées au dernier match et un nouveau leader.",
        "",
        "Les résultats complets seront affichés à la salle après validation des arbitres.",
        "",
        4,
    ),
    Exemple(
        "2026-08-31",
        Categorie.COMPETITION,
        "Street Fighter 6 : Cotonou tient sa finale d'été",
        "Street Fighter 6: Cotonou holds its summer final",
        "Trente-deux joueurs se sont affrontés sur une journée.",
        "Thirty-two players competed over a single day.",
        "La finale s'est jouée en cinq manches gagnantes.",
        "The final was played as a first to five.",
        1,
    ),
    Exemple(
        "2026-08-25",
        Categorie.INSTITUTION,
        "La commission d'arbitrage recrute",
        "The refereeing committee is recruiting",
        "Une formation de deux jours ouvrira la saison.",
        "A two-day course will open the season.",
        "Les candidatures sont reçues par les associations affiliées.",
        "Applications are taken by affiliated associations.",
        2,
    ),
    Exemple(
        "2026-08-19",
        Categorie.SELECTION,
        "eFootball : la présélection est connue",
        "eFootball: the shortlist is out",
        "Huit joueurs poursuivent la préparation.",
        "Eight players continue their preparation.",
        "La liste finale sera arrêtée après deux rencontres amicales.",
        "The final list will follow two friendly matches.",
        3,
    ),
    Exemple(
        "2026-08-13",
        Categorie.COMMUNAUTE,
        "Porto-Novo ouvre un club d'esport au lycée",
        "Porto-Novo opens a high-school esports club",
        "Une vingtaine d'élèves se retrouvent chaque mercredi.",
        "Around twenty pupils meet every Wednesday.",
        "L'encadrement est assuré par des enseignants volontaires.",
        "Volunteer teachers supervise the sessions.",
        4,
    ),
    Exemple(
        "2026-08-07",
        Categorie.COMPETITION,
        "Clash Royale : le circuit passe par Abomey",
        "Clash Royale: the circuit stops in Abomey",
        "Une étape ouverte à tous, sans classement préalable.",
        "An open stage, with no ranking required.",
        "Les quatre premiers marquent des points pour le classement national.",
        "The top four earn national ranking points.",
        5,
    ),
    Exemple(
        "2026-08-01",
        Categorie.INSTITUTION,
        "Un code de conduite pour les compétitions",
        "A code of conduct for competitions",
        "Il s'appliquera aux joueurs, aux encadrants et au public.",
        "It will apply to players, staff and spectators.",
        "La commission de discipline en contrôlera le respect.",
        "The disciplinary committee will enforce it.",
        1,
    ),
    Exemple(
        "2026-07-26",
        Categorie.SELECTION,
        "Mobile Legends : une équipe nationale à construire",
        "Mobile Legends: building a national team",
        "Les détections commenceront en ligne.",
        "Tryouts will start online.",
        "Les meilleures équipes seront invitées à Cotonou.",
        "The best teams will be invited to Cotonou.",
        2,
    ),
    Exemple(
        "2026-07-20",
        Categorie.COMMUNAUTE,
        "Ouidah : un tournoi de quartier fait salle comble",
        "Ouidah: a neighbourhood tournament draws a full house",
        "Plus de cent personnes ont suivi les finales.",
        "More than a hundred people watched the finals.",
        "Les organisateurs préparent une deuxième édition.",
        "The organisers are preparing a second edition.",
        3,
    ),
    Exemple(
        "2026-07-14",
        Categorie.COMPETITION,
        "Championnat scolaire : les règles publiées",
        "School championship: the rules are published",
        "Chaque établissement peut engager deux équipes.",
        "Each school may enter two teams.",
        "Les rencontres se joueront en dehors des heures de cours.",
        "Matches will be played outside class hours.",
        4,
    ),
    Exemple(
        "2026-07-07",
        Categorie.INSTITUTION,
        "La fédération publie son bilan de mi-saison",
        "The federation publishes its mid-season report",
        "Licences, tournois et formations : les grandes lignes.",
        "Licences, tournaments and training: the highlights.",
        "Le document complet sera présenté à la prochaine assemblée.",
        "The full report will be presented at the next assembly.",
        5,
    ),
    Exemple(
        "2026-06-30",
        Categorie.SELECTION,
        "Retour sur le stage de juin",
        "Looking back at the June training camp",
        "Trois jours d'entraînement et de matchs d'étude.",
        "Three days of practice and review matches.",
        "Le prochain rassemblement est prévu en septembre.",
        "The next camp is planned for September.",
        1,
    ),
    Exemple(
        None,
        Categorie.INSTITUTION,
        "Projet de calendrier 2027",
        "Draft 2027 calendar",
        "Version de travail, à discuter avec les associations.",
        "Working version, to be discussed with the associations.",
        "Les dates ne sont pas arrêtées.",
        "Dates are not final.",
        5,
    ),
    Exemple(
        "2099-01-01",
        Categorie.COMPETITION,
        "Finale nationale : le programme",
        "National final: the programme",
        "Horaires et affiches de la journée.",
        "The day's schedule and line-up.",
        "Les portes ouvriront à 9 heures.",
        "Doors open at 9 a.m.",
        3,
    ),
]

RETIRE = Exemple(
    "2026-07-01",
    Categorie.COMMUNAUTE,
    "Ancien appel aux bénévoles",
    "Former call for volunteers",
    "La campagne est close.",
    "The campaign is closed.",
    "Merci à toutes les personnes qui ont répondu.",
    "Thank you to everyone who answered.",
    2,
)
