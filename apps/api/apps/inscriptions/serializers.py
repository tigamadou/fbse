"""Formes JSON des participants d'un tournoi (spec 4a, § 6 et § 17).

Rien ne sort qui situe un participant retenu : ni tête de série, ni identifiant, ni date. D'une team, ni nombre
d'alignés, ni rôle, ni ordre de composition.
"""

from typing import Any

from rest_framework import serializers

from apps.images.serializers import ImageSerializer
from apps.inscriptions.models import Inscription
from apps.joueurs.lecture import teams_actuelles
from apps.joueurs.models import Joueur
from apps.joueurs.serializers import (
    DepartementCiteSerializer,
    TeamCiteeSerializer,
    departement_cite,
    image_servie,
)
from apps.tournois.fiche import ParticipantsLus
from apps.tournois.serializers import FormatEpreuveSerializer


class JoueurParticipantSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    pseudo = serializers.CharField()
    nom = serializers.CharField(allow_null=True)
    image = ImageSerializer(allow_null=True)
    departement = DepartementCiteSerializer(allow_null=True)
    teams = TeamCiteeSerializer(many=True)


class AligneCiteSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    pseudo = serializers.CharField()
    nom = serializers.CharField(allow_null=True)


class TeamParticipanteSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    tag = serializers.CharField()
    logo = ImageSerializer(allow_null=True)
    alignes = AligneCiteSerializer(many=True)


def _identite(joueur: Joueur) -> dict[str, Any]:
    return {"slug": joueur.slug, "pseudo": joueur.pseudo, "nom": joueur.nom_complet}


def _joueur(inscription: Inscription) -> dict[str, Any]:
    joueur = inscription.joueur
    assert joueur is not None  # noqa: S101 (pour le typage : une épreuve de joueurs)
    return _identite(joueur) | {
        "image": image_servie(joueur.image),
        "departement": departement_cite(joueur.departement),
        "teams": TeamCiteeSerializer(teams_actuelles(joueur.__dict__["actuels"]), many=True).data,
    }


def _team(inscription: Inscription) -> dict[str, Any]:
    team = inscription.team
    assert team is not None  # noqa: S101 (pour le typage : une épreuve de teams)
    return TeamCiteeSerializer(team).data | {
        "logo": image_servie(team.logo),
        # Jamais « inscription.alignes », qui nommerait des mineurs
        "alignes": [_identite(aligne.joueur) for aligne in inscription.__dict__["alignes_affiches"]],
    }


class ParticipantsTournoiSerializer(serializers.Serializer[Any]):
    base = serializers.IntegerField(help_text="Inscrits de l'épreuve")
    total = serializers.IntegerField(help_text="Participants qui peuvent être montrés")
    page = serializers.IntegerField()
    par_page = serializers.IntegerField()
    jeu = serializers.CharField(help_text="Adresse du jeu servi")
    format = FormatEpreuveSerializer()
    non_affiches = serializers.IntegerField()
    joueurs = JoueurParticipantSerializer(many=True)
    teams = TeamParticipanteSerializer(many=True)

    def to_representation(self, instance: ParticipantsLus) -> dict[str, Any]:
        epreuve, page = instance.epreuve, instance.page
        de_joueurs = epreuve.participants == "joueurs"
        return {
            "base": page.inscrits,
            "total": page.total,
            "page": page.page,
            "par_page": page.par_page,
            "jeu": epreuve.jeu.slug,
            "format": {"participants": epreuve.participants, "titulaires": epreuve.titulaires},
            "non_affiches": page.non_affiches,
            "joueurs": [_joueur(inscription) for inscription in page.inscriptions] if de_joueurs else [],
            "teams": [] if de_joueurs else [_team(inscription) for inscription in page.inscriptions],
        }
