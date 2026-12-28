"""Les associations affiliées de la maquette, sans logo, et une dépubliée ; présentations et contacts fictifs.

Relançable : une association est retrouvée par son adresse, et garde son logo.
"""

from dataclasses import replace

from apps.associations.models import Association
from apps.associations.services import DonneesAssociation, enregistrer_association

ASSOCIATIONS: tuple[DonneesAssociation, ...] = (
    DonneesAssociation(
        slug="gaming-universitaire-abomey-calavi",
        sigle="AGU",
        nom="Gaming Universitaire d'Abomey-Calavi",
        ville="Abomey-Calavi",
        departement="atlantique",
        presentation_fr="Le club des étudiants joueurs : entraînements et tournois entre facultés.",
        presentation_en="The club for student players: training sessions and tournaments between faculties.",
        telephone="+229 01 00 00 00 01",
        courriel="contact@agu.example",
    ),
    DonneesAssociation(
        slug="cotonou-esports-club",
        sigle="CEC",
        nom="Cotonou Esports Club",
        ville="Cotonou",
        departement="littoral",
        presentation_fr="Club de compétition de Cotonou, ouvert aux jeux de combat et de football.",
        presentation_en="A competitive club in Cotonou, open to fighting and football games.",
        telephone="+229 01 00 00 00 02",
        courriel="contact@cec.example",
        site="https://cec.example",
    ),
    DonneesAssociation(
        slug="parakou-gamers-association",
        sigle="PGA",
        nom="Parakou Gamers Association",
        ville="Parakou",
        departement="borgou",
        presentation_fr="L'association rassemble les joueurs du nord autour de rendez-vous réguliers.",
        presentation_en="The association brings together players from the north at regular meet-ups.",
        telephone="+229 01 00 00 00 03",
        courriel="contact@pga.example",
    ),
    DonneesAssociation(
        slug="ouidah-e-sport",
        sigle="OES",
        nom="Ouidah E-Sport",
        ville="Ouidah",
        departement="atlantique",
        presentation_fr="Initiation et compétition pour les joueurs de Ouidah.",
        presentation_en="Introductory sessions and competition for players in Ouidah.",
        telephone="+229 01 00 00 00 04",
        courriel="contact@oes.example",
    ),
    DonneesAssociation(
        slug="porto-novo-fighting-club",
        sigle="PFC",
        nom="Porto-Novo Fighting Club",
        ville="Porto-Novo",
        departement="oueme",
        presentation_fr="Le club des jeux de combat de la capitale.",
        presentation_en="The fighting game club of the capital.",
        telephone="+229 01 00 00 00 05",
        courriel="contact@pfc.example",
    ),
    DonneesAssociation(
        slug="natitingou-mobile-league",
        sigle="NML",
        nom="Natitingou Mobile League",
        ville="Natitingou",
        departement="atacora",
        presentation_fr="Ligue de jeux sur téléphone de l'Atacora.",
    ),
    # Le cas d'une association qui n'est plus affiliée
    DonneesAssociation(
        slug="association-dissoute-demo",
        sigle="AD",
        nom="Association dissoute (démo)",
        ville="Lokossa",
        departement="mono",
        courriel="contact@ad.example",
        publiee=False,
    ),
)


def charger() -> None:
    for donnees in ASSOCIATIONS:
        existante = Association.objects.filter(slug=donnees.slug).first()
        if existante is not None:
            donnees = replace(donnees, image=existante.image)
        enregistrer_association(donnees, existante)
