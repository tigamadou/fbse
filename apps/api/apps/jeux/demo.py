"""Les six jeux de la maquette et un septième, fictif, retiré des titres officiels. Sans visuel : aucune image de jeu
n'est publiée. Aucun âge PEGI n'est deviné.

Ce module ne charge pas les textes officiels : il rattache les annexes déjà présentes. Avec « make demo », les apps
passent par ordre alphabétique et « tournois », qui vient après « textes », rappelle `charger()` : les annexes sont
rattachées dès le premier chargement.
"""

from typing import NamedTuple

from apps.jeux.models import Jeu
from apps.jeux.services import DonneesJeu, activer, desactiver, enregistrer_jeu
from apps.textes.models import Document


class Exemple(NamedTuple):
    nom: str
    code: str
    slug: str
    genre_fr: str
    genre_en: str
    format: str
    plateformes: tuple[str, ...]
    presentation_fr: str
    presentation_en: str
    nom_complet: str = ""
    editeur: str = ""
    pegi: int | None = None
    annexe: str = ""  # titre français du règlement
    retire: bool = False


# Dans l'ordre d'affichage
JEUX = [
    Exemple(
        "Tekken 8",
        "TK8",
        "tekken-8",
        "Combat",
        "Fighting",
        "1v1",
        ("PS5", "PC"),
        "Jeu de combat en trois dimensions, discipline historique de la scène béninoise. Compétitions jouées sur "
        "PS5, paramètres de tournoi FBSE, manches en 3 rounds gagnants.",
        "A three-dimensional fighting game and a long-standing discipline of the Beninese scene. Competitions are "
        "played on PS5 with FBSE tournament settings, first to 3 rounds.",
        editeur="Bandai Namco",
        pegi=12,
        annexe="Annexe 1 — Tekken 8",
    ),
    Exemple(
        "Street Fighter 6",
        "SF6",
        "street-fighter-6",
        "Combat",
        "Fighting",
        "1v1",
        ("PS5", "PC"),
        "Jeu de combat en un contre un.",
        "A one-on-one fighting game.",
        editeur="Capcom",
    ),
    Exemple(
        "EA FC 27",
        "FC27",
        "ea-fc-27",
        "Football",
        "Football",
        "1v1",
        ("PS5",),
        "Simulation de football en un contre un.",
        "A one-on-one football simulation.",
        editeur="EA Sports",
        annexe="Annexe 2 — EA FC 27",
    ),
    Exemple(
        "eFootball",
        "eFB",
        "efootball",
        "Football",
        "Football",
        "1v1",
        ("Mobile",),
        "Jeu de football joué sur mobile.",
        "A football game played on mobile.",
        editeur="Konami",
    ),
    Exemple(
        "Clash Royale",
        "CR",
        "clash-royale",
        "Stratégie",
        "Strategy",
        "1v1",
        ("Mobile",),
        "Jeu de stratégie en temps réel sur mobile.",
        "A real-time strategy game on mobile.",
        editeur="Supercell",
    ),
    Exemple(
        "MLBB",
        "MLBB",
        "mlbb",
        "MOBA",
        "MOBA",
        "5v5",
        ("Mobile",),
        "Jeu d'arène en équipes de cinq sur mobile.",
        "A five-a-side team arena game on mobile.",
        nom_complet="Mobile Legends: Bang Bang",
        editeur="Moonton",
    ),
    # Fictif et en français seulement : montre un jeu retiré et la mention de langue
    Exemple(
        "Duel des Lagunes",
        "DDL",
        "duel-des-lagunes",
        "Combat",
        "",
        "1v1",
        ("Mobile",),
        "Jeu fictif de démonstration, retiré des titres officiels.",
        "",
        retire=True,
    ),
]


def _reglement(exemple: Exemple, existant: Jeu | None) -> Document | None:
    """L'annexe du jeu si les textes sont chargés, sinon le règlement déjà posé."""
    annexe = None
    if exemple.annexe:
        annexe = Document.objects.filter(famille=Document.Famille.REGLEMENT_SPORTIF, titre_fr=exemple.annexe).first()
    if annexe is None and existant is not None:
        return existant.reglement
    return annexe


def _donnees(exemple: Exemple, ordre: int, existant: Jeu | None) -> DonneesJeu:
    """Les images posées à la main sont gardées."""
    return DonneesJeu(
        nom=exemple.nom,
        code=exemple.code,
        slug=exemple.slug,
        ordre=ordre,
        nom_complet=exemple.nom_complet,
        editeur=exemple.editeur,
        genre_fr=exemple.genre_fr,
        genre_en=exemple.genre_en,
        format=exemple.format,
        plateformes=exemple.plateformes,
        pegi=exemple.pegi,
        presentation_fr=exemple.presentation_fr,
        presentation_en=exemple.presentation_en,
        image=None if existant is None else existant.image,
        logo=None if existant is None else existant.logo,
        banniere=None if existant is None else existant.banniere,
        reglement=_reglement(exemple, existant),
    )


def charger() -> None:
    for ordre, exemple in enumerate(JEUX, start=1):
        existant = Jeu.objects.filter(slug=exemple.slug).first()
        jeu = enregistrer_jeu(_donnees(exemple, ordre, existant), existant)
        if exemple.retire:
            if jeu.ouvert_le is None:
                activer(jeu)
            desactiver(jeu)
        else:
            activer(jeu)
