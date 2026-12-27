"""Formes JSON des associations (spec 3c, § 7). `context["langue"]` est la langue **demandée**.

Aucun joueur : des nombres de membres seulement.
"""

from typing import Any

from rest_framework import serializers

from apps.actualites.serializers import LANGUES
from apps.associations.lecture import Annuaire, FicheLue, LigneLue, TeamLue
from apps.associations.models import Association
from apps.images.serializers import ImageSerializer
from apps.joueurs.serializers import (
    DepartementCiteSerializer,
    JeuCiteSerializer,
    TeamCiteeSerializer,
    departement_cite,
    image_servie,
    jeux_cites,
)
from apps.noyau.traduction import langue_servie, traduit


def _commun(association: Association) -> dict[str, Any]:
    return {
        "slug": association.slug,
        "nom": association.nom,
        "sigle": association.sigle,
        "logo": image_servie(association.image),
        "ville": association.ville,
        "departement": departement_cite(association.departement),
    }


class LigneAssociationSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    sigle = serializers.CharField()
    logo = ImageSerializer(allow_null=True)
    ville = serializers.CharField()
    departement = DepartementCiteSerializer()
    teams = serializers.IntegerField(help_text="Nombre de teams du club")

    def to_representation(self, instance: LigneLue) -> dict[str, Any]:
        return _commun(instance.association) | {"teams": instance.teams}


class FiltresAssociationsSerializer(serializers.Serializer[Any]):
    departements = DepartementCiteSerializer(many=True)
    villes = serializers.ListField(child=serializers.CharField())
    jeux = JeuCiteSerializer(many=True)

    def to_representation(self, instance: Annuaire) -> dict[str, Any]:
        return {
            "departements": [departement_cite(cle) for cle in instance.filtre_departements],
            "villes": instance.filtre_villes,
            "jeux": JeuCiteSerializer(instance.filtre_jeux, many=True).data,
        }


class AnnuaireAssociationsSerializer(serializers.Serializer[Any]):
    base = serializers.IntegerField(help_text="Sans recherche ni filtre")
    total = serializers.IntegerField(help_text="Après recherche et filtres")
    page = serializers.IntegerField()
    par_page = serializers.IntegerField()
    departements = serializers.IntegerField(help_text="Départements couverts, sans filtre")
    associations = LigneAssociationSerializer(many=True)
    filtres = FiltresAssociationsSerializer()

    def to_representation(self, instance: Annuaire) -> dict[str, Any]:
        return {
            "base": instance.base,
            "total": instance.total,
            "page": instance.page,
            "par_page": instance.par_page,
            "departements": instance.departements,
            "associations": LigneAssociationSerializer(instance.associations, many=True).data,
            "filtres": FiltresAssociationsSerializer(instance).data,
        }


class TeamDuClubSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    tag = serializers.CharField()
    logo = ImageSerializer(allow_null=True)
    ville = serializers.CharField()
    membres = serializers.IntegerField(help_text="Personnes de l'effectif actuel")
    jeux = JeuCiteSerializer(many=True)

    def to_representation(self, instance: TeamLue) -> dict[str, Any]:
        team = instance.team
        return TeamCiteeSerializer(team).data | {
            "logo": image_servie(team.logo),
            "ville": team.ville,
            "membres": instance.membres,
            "jeux": jeux_cites(team),
        }


class FicheAssociationSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    sigle = serializers.CharField()
    logo = ImageSerializer(allow_null=True)
    ville = serializers.CharField()
    departement = DepartementCiteSerializer()
    presentation = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")
    telephone = serializers.CharField(help_text="Vide : non communiqué")
    courriel = serializers.CharField(help_text="Vide : non communiqué")
    site = serializers.CharField(help_text="Vide : aucun")
    teams = TeamDuClubSerializer(many=True)

    def to_representation(self, instance: FicheLue) -> dict[str, Any]:
        association = instance.association
        servie = langue_servie(association, ["presentation"], self.context["langue"])
        return _commun(association) | {
            "presentation": traduit(association, "presentation", servie),
            "langue": servie,
            "telephone": association.telephone,
            "courriel": association.courriel,
            "site": association.site,
            "teams": TeamDuClubSerializer(instance.teams, many=True).data,
        }
