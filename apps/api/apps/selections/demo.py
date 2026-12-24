"""Sélections de démonstration, tirées de la maquette. Personnes, pseudos et compétitions fictifs.

Relançable : chaque contenu est retrouvé puis réenregistré, et les dates suivent le jour du chargement.
"""

from dataclasses import dataclass
from datetime import date, timedelta

from django.utils import timezone

from apps.images.demo import photo_demo
from apps.jeux import demo as demo_jeux
from apps.jeux.models import Jeu
from apps.joueurs import demo as demo_joueurs
from apps.joueurs.models import Joueur
from apps.selections.models import Echeance, Resultat, Selection
from apps.selections.services import (
    DonneesEcheance,
    DonneesLigne,
    DonneesResultat,
    DonneesSelection,
    DonneesStaff,
    enregistrer_echeance,
    enregistrer_effectif,
    enregistrer_resultat,
    enregistrer_selection,
    enregistrer_staff,
    publier,
    retirer,
)

SAISON = "2026–2027"


@dataclass(frozen=True, kw_only=True)
class Equipe:
    jeu: str
    categorie: str
    pseudos: tuple[str, ...]
    photo: int | None = None
    etat: str = "publiee"
    code: str | None = None


EQUIPES = (
    Equipe(
        jeu="tekken-8",
        categorie="open",
        pseudos=("Zangbéto", "Kpakpato", "Ayaba", "Mawuena", "Sèna"),
        photo=1,
        code="tk8",
    ),
    Equipe(jeu="street-fighter-6", categorie="open", pseudos=("Hadoken229", "Sika", "Agbo"), photo=2),
    Equipe(jeu="ea-fc-27", categorie="open", pseudos=("Maxi10", "Akpovi", "Yémalin", "Coffi_FC")),
    Equipe(jeu="ea-fc-27", categorie="jeunes", pseudos=("Dossou_FC", "Mini_Striker", "Kiki229"), photo=4),
    Equipe(jeu="mlbb", categorie="open", pseudos=("Lokossa", "Fifamè", "Tundé", "Nado", "Gbèmi", "Ras_B")),
    Equipe(jeu="clash-royale", categorie="feminin", pseudos=("Reine_CR", "Ablawa", "Lys"), photo=5),
    Equipe(jeu="efootball", categorie="open", pseudos=("Koffi_eF",), etat="brouillon"),
    Equipe(jeu="efootball", categorie="feminin", pseudos=("Sika",), etat="retiree"),
)

# La fiche de la maquette 26a ; dans l'ordre de l'effectif : sélections, puis rang national
TEKKEN = "tekken-8-open"
PALMARES_TEKKEN = ((4, 1), (3, 2), (2, 3), (1, 4), (1, 5))
CAPITAINE = "Kpakpato"
REMPLACANT = "Sèna"

STAFF = (
    ("Sélectionneur", "National coach"),
    ("Coach", "Coach"),
    ("Manager de la délégation", "Delegation manager"),
)

ACCROCHE_FR = "Une sélection fondée sur le classement national."
ACCROCHE_EN = "A selection built on the national ranking."
ETAPES_FR = [
    {
        "titre": "Classement national",
        "texte": "Les quatre premiers du classement Tekken 8 Open à la date de clôture sont retenus d'office.",
    },
    {
        "titre": "Choix du sélectionneur",
        "texte": "Le remplaçant est désigné parmi les rangs 5 à 8, sur critères sportifs publiés.",
    },
    {
        "titre": "Validation",
        "texte": "Liste validée par la commission sportive et publiée 30 jours avant l'échéance. Recours possible sous "
        "7 jours.",
    },
]
ETAPES_EN = [
    {
        "titre": "National ranking",
        "texte": "The top four of the Tekken 8 Open ranking on the closing date are selected automatically.",
    },
    {
        "titre": "Coach's choice",
        "texte": "The substitute is picked from ranks 5 to 8, on published sporting criteria.",
    },
    {
        "titre": "Approval",
        "texte": "The list is approved by the sports committee and published 30 days before the event. Appeals are open "
        "for 7 days.",
    },
]

COTONOU = ("Cotonou · Palais des Sports", "Cotonou · Sports Palace")
EN_LIGNE = ("En ligne", "Online")
A_CONFIRMER = ("Lieu à confirmer", "Venue to be confirmed")


@dataclass(frozen=True, kw_only=True)
class RendezVous:
    nom: tuple[str, str]
    lieu: tuple[str, str]
    selections: tuple[str, ...]
    type: str = "competition"
    # Au mois près, `dans` compte des mois ; au jour, des jours
    precision: str = "mois"
    dans: int


ECHEANCES = (
    RendezVous(
        nom=("Stage de préparation", "Training camp"),
        lieu=COTONOU,
        selections=(TEKKEN,),
        type="preparation",
        precision="jour",
        dans=30,
    ),
    RendezVous(
        nom=("Match amical en ligne", "Online friendly match"),
        lieu=EN_LIGNE,
        selections=(TEKKEN,),
        type="preparation",
        dans=2,
    ),
    RendezVous(
        nom=("Qualifications africaines MLBB", "MLBB African qualifiers"),
        lieu=EN_LIGNE,
        selections=("mlbb-open",),
        dans=3,
    ),
    RendezVous(
        nom=("Championnats d'Afrique de l'esport", "African Esports Championships"),
        lieu=A_CONFIRMER,
        selections=(TEKKEN, "street-fighter-6-open"),
        dans=4,
    ),
    RendezVous(
        nom=("Coupe d'Afrique des nations eFootball", "eFootball Africa Cup of Nations"),
        lieu=A_CONFIRMER,
        selections=("ea-fc-27-open",),
        dans=5,
    ),
    # Sans anglais : la page montre le repli sur le français
    RendezVous(
        nom=("Tournoi féminin continental", ""),
        lieu=("Lieu à confirmer", ""),
        selections=("clash-royale-feminin",),
        dans=6,
    ),
    RendezVous(
        nom=("Mondial jeunes", "Youth World Championship"),
        lieu=A_CONFIRMER,
        selections=("ea-fc-27-jeunes",),
        dans=8,
    ),
    # Passée : absente de la page
    RendezVous(
        nom=("Open de préparation", "Warm-up Open"),
        lieu=COTONOU,
        selections=(TEKKEN,),
        precision="jour",
        dans=-60,
    ),
)

# Compétition (français, anglais), rang, mois écoulés, sélection, joueur
RESULTATS: tuple[tuple[tuple[str, str], int, int, str, str | None], ...] = (
    (("Championnats d'Afrique — Tekken", "African Championships — Tekken"), 2, 10, TEKKEN, "Zangbéto"),
    (
        ("Championnats d'Afrique — Tekken par équipes", "African Championships — Tekken teams"),
        3,
        10,
        TEKKEN,
        None,
    ),
    (("Coupe d'Afrique eFootball — par équipes", "eFootball Africa Cup — teams"), 3, 9, "ea-fc-27-open", None),
    (("Mondial jeunes — EA FC", "Youth World Championship — EA FC"), 5, 13, "ea-fc-27-jeunes", "Dossou_FC"),
    (("Mondial — Tekken", "World Championship — Tekken"), 9, 13, TEKKEN, "Kpakpato"),
)


def _mois(dans: int) -> date:
    """Premier jour du mois situé `dans` mois après le mois courant."""
    aujourd_hui = timezone.localdate()
    annee, mois = divmod(aujourd_hui.year * 12 + aujourd_hui.month - 1 + dans, 12)
    return date(annee, mois + 1, 1)


def _ligne(equipe: Selection, position: int, pseudo: str) -> DonneesLigne:
    selections, rang = PALMARES_TEKKEN[position] if equipe.slug == TEKKEN else (None, None)
    return DonneesLigne(
        joueur=Joueur.objects.get(pseudo=pseudo),
        statut="remplacant" if pseudo == REMPLACANT else "titulaire",
        capitaine=pseudo == CAPITAINE,
        nombre_selections=selections,
        rang=rang,
    )


def _charger_equipe(equipe: Equipe) -> Selection:
    jeu = Jeu.objects.get(slug=equipe.jeu)
    existante = Selection.objects.filter(jeu=jeu, categorie=equipe.categorie).first()
    detaillee = f"{equipe.jeu}-{equipe.categorie}" == TEKKEN
    selection = enregistrer_selection(
        DonneesSelection(
            jeu=jeu,
            categorie=equipe.categorie,
            saison=SAISON,
            image=None if equipe.photo is None else photo_demo(equipe.photo),
            accroche_fr=ACCROCHE_FR if detaillee else "",
            accroche_en=ACCROCHE_EN if detaillee else "",
            etapes_fr=ETAPES_FR if detaillee else (),
            etapes_en=ETAPES_EN if detaillee else (),
        ),
        existante,
    )
    enregistrer_effectif(selection, [_ligne(selection, rang, pseudo) for rang, pseudo in enumerate(equipe.pseudos)])
    membres = STAFF if detaillee else ()
    enregistrer_staff(selection, [DonneesStaff(nom="Prénom Nom", role_fr=fr, role_en=en) for fr, en in membres])

    if equipe.etat == "publiee":
        publier(selection, equipe.code)
    elif equipe.etat == "retiree" and selection.publiee_le is None:
        retirer(publier(selection))
    return selection


def charger() -> None:
    demo_jeux.charger()
    demo_joueurs.charger()
    selections = {selection.slug: selection for selection in map(_charger_equipe, EQUIPES)}

    for prevue in ECHEANCES:
        au_jour = prevue.precision == "jour"
        enregistrer_echeance(
            DonneesEcheance(
                nom_fr=prevue.nom[0],
                nom_en=prevue.nom[1],
                lieu_fr=prevue.lieu[0],
                lieu_en=prevue.lieu[1],
                debut=timezone.localdate() + timedelta(days=prevue.dans) if au_jour else _mois(prevue.dans),
                precision=prevue.precision,
                type=prevue.type,
                selections=[selections[slug] for slug in prevue.selections],
            ),
            Echeance.objects.filter(nom_fr=prevue.nom[0]).first(),
        )

    for (competition_fr, competition_en), rang, il_y_a, slug, pseudo in RESULTATS:
        selection = selections[slug]
        enregistrer_resultat(
            DonneesResultat(
                selection=selection,
                rang=rang,
                competition_fr=competition_fr,
                competition_en=competition_en,
                mois=_mois(-il_y_a),
                joueur=None if pseudo is None else Joueur.objects.get(pseudo=pseudo),
            ),
            Resultat.objects.filter(selection=selection, competition_fr=competition_fr).first(),
        )
