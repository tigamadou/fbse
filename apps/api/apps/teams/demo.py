"""Teams et passages fictifs de démonstration. Relançable : une team est retrouvée par son tag, un passage par sa team,
son joueur, son rôle, son jeu et son entrée.
"""

from datetime import date
from typing import NamedTuple

from django.utils.text import slugify

from apps.associations import demo as demo_associations
from apps.associations.models import Association
from apps.jeux import demo as demo_jeux
from apps.jeux.models import Jeu
from apps.joueurs import demo as demo_joueurs
from apps.joueurs.models import Joueur
from apps.teams.models import Passage, Team
from apps.teams.services import DonneesPassage, DonneesTeam, enregistrer_passage, enregistrer_team


class Equipe(NamedTuple):
    tag: str
    nom: str
    jeux: tuple[str, ...]
    ville: str
    departement: str
    annee: int | None
    association: str = ""


EQUIPES = (
    Equipe(
        "CTN",
        "Cotonou Titans",
        ("ea-fc-27", "tekken-8", "street-fighter-6"),
        "Cotonou",
        "littoral",
        2025,
        "cotonou-esports-club",
    ),
    Equipe("ATL", "Atlantique Lions", ("mlbb",), "Abomey-Calavi", "atlantique", 2024),
    Equipe("PNV", "Porto-Novo Vaillants", ("street-fighter-6", "tekken-8"), "Porto-Novo", "oueme", 2025),
    Equipe("BRG", "Borgou Eagles", ("mlbb",), "Parakou", "borgou", 2024),
    Equipe(
        "AKP", "Akpakpa Fight Club", ("tekken-8",), "Cotonou", "littoral", 2024, "cotonou-esports-club"
    ),
    Equipe("OUE", "Ouémé Kings", ("mlbb",), "Porto-Novo", "oueme", 2025),
    Equipe("OUI", "Ouidah Legacy", ("ea-fc-27",), "Ouidah", "atlantique", 2025),
    Equipe("PKU", "Parakou Hawks", ("tekken-8", "clash-royale"), "Parakou", "borgou", 2026),
    Equipe("GRL", "Girls Level Up", ("street-fighter-6", "clash-royale"), "Cotonou", "littoral", 2025),
    Equipe("DSZ", "Dassa Zone", ("efootball",), "Dassa-Zoumè", "collines", 2026),
    Equipe("ABM", "Abomey Royals", ("ea-fc-27",), "Abomey", "zou", 2026),
    Equipe("NAT", "Natitingou Peaks", ("clash-royale",), "Natitingou", "atacora", 2026),
    Equipe("VIDE", "Démo Sans Effectif", (), "Lokossa", "mono", None),
)


class Parcours(NamedTuple):
    team: str
    pseudo: str
    jeu: str
    # « MM.AAAA »
    entree: str
    sortie: str = ""
    role: str = "joueur"
    capitaine: bool = False


PASSAGES = (
    Parcours("CTN", "Kpakpato", "tekken-8", "01.2026", capitaine=True),
    Parcours("CTN", "Sika", "street-fighter-6", "02.2026"),
    Parcours("CTN", "Yémalin", "tekken-8", "09.2025"),
    Parcours("CTN", "Agbo", "clash-royale", "04.2025", "12.2025"),
    Parcours("CTN", "Akpovi", "ea-fc-27", "06.2025"),
    Parcours("CTN", "Hadoken229", "street-fighter-6", "03.2025"),
    Parcours("CTN", "Tchokpon", "ea-fc-27", "01.2025", "08.2025"),
    Parcours("CTN", "Dossou_FC", "ea-fc-27", "01.2025"),
    Parcours("CTN", "Maxi10", "ea-fc-27", "01.2025"),
    Parcours("CTN", "Nonvidé", "", "01.2025", role="manager"),
    Parcours("AKP", "Kpakpato", "tekken-8", "03.2025", "12.2025", capitaine=True),
    Parcours("AKP", "Ayaba", "tekken-8", "01.2025"),
    Parcours("ATL", "Lokossa", "mlbb", "01.2024"),
    Parcours("ATL", "Tundé", "mlbb", "01.2024"),
    Parcours("PNV", "Sèna", "street-fighter-6", "03.2025"),
    Parcours("PNV", "Retour_Demo", "tekken-8", "01.2025", "06.2025"),
    Parcours("PNV", "Retour_Demo", "tekken-8", "06.2025"),
    Parcours("BRG", "Nado", "mlbb", "01.2024"),
    Parcours("BRG", "Gbèmi", "mlbb", "01.2024"),
    Parcours("BRG", "Double_Jeu", "mlbb", "01.2024"),
    Parcours("BRG", "Double_Jeu", "mlbb", "01.2024", role="entraineur"),
    Parcours("OUE", "Ras_B", "mlbb", "01.2025"),
    Parcours("OUE", "Masque_Demo", "mlbb", "01.2025"),
    Parcours("OUI", "Codjo", "ea-fc-27", "01.2025"),
    Parcours("OUI", "Tchokpon", "ea-fc-27", "09.2025"),
    Parcours("PKU", "Gbèto", "tekken-8", "01.2026"),
    Parcours("PKU", "Double_Jeu", "tekken-8", "01.2026", capitaine=True),
    Parcours("GRL", "Fifamè", "street-fighter-6", "01.2025"),
    Parcours("GRL", "Reine_CR", "clash-royale", "01.2025"),
    Parcours("GRL", "Ablawa", "clash-royale", "01.2025"),
    Parcours("GRL", "Lys", "clash-royale", "01.2025"),
    Parcours("DSZ", "Koffi_eF", "efootball", "01.2026"),
    Parcours("ABM", "Coffi_FC", "ea-fc-27", "01.2026"),
    Parcours("ABM", "Sans_Age", "ea-fc-27", "01.2026"),
    Parcours("NAT", "Agbo", "clash-royale", "01.2026"),
)


def _mois(valeur: str) -> date:
    mois, annee = valeur.split(".")
    return date(int(annee), int(mois), 1)


def _charger_equipe(equipe: Equipe, jeux: dict[str, Jeu]) -> Team:
    association = None
    if equipe.association:
        association = Association.objects.get(slug=equipe.association)
    donnees = DonneesTeam(
        nom=equipe.nom,
        tag=equipe.tag,
        ville=equipe.ville,
        departement=equipe.departement,
        jeux=[jeux[slug] for slug in equipe.jeux],
        creation=None if equipe.annee is None else date(equipe.annee, 1, 1),
        association=association,
    )
    return enregistrer_team(donnees, Team.objects.filter(tag=equipe.tag).first())


def _charger_passage(parcours: Parcours, team: Team, jeux: dict[str, Jeu]) -> None:
    donnees = DonneesPassage(
        team=team,
        joueur=Joueur.objects.get(slug=slugify(parcours.pseudo)),
        role=parcours.role,
        jeu=jeux[parcours.jeu] if parcours.jeu else None,
        capitaine=parcours.capitaine,
        entree=_mois(parcours.entree),
        sortie=_mois(parcours.sortie) if parcours.sortie else None,
    )
    existant = Passage.objects.filter(
        team=team, joueur=donnees.joueur, role=donnees.role, jeu=donnees.jeu, entree=donnees.entree
    ).first()
    enregistrer_passage(donnees, existant)


def charger() -> None:
    demo_jeux.charger()
    demo_associations.charger()
    demo_joueurs.charger()
    jeux = {jeu.slug: jeu for jeu in Jeu.objects.all()}
    teams = {equipe.tag: _charger_equipe(equipe, jeux) for equipe in EQUIPES}
    for parcours in PASSAGES:
        _charger_passage(parcours, teams[parcours.team], jeux)
