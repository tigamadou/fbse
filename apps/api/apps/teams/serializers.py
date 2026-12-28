"""Formes JSON des teams. Un joueur retenu n'arrive jamais jusqu'ici : voir `lecture`."""

from typing import Any

from rest_framework import serializers

from apps.associations.models import Association
from apps.images.serializers import ImageSerializer
from apps.joueurs.models import Joueur
from apps.joueurs.serializers import (
    MOIS,
    DepartementCiteSerializer,
    JeuCiteSerializer,
    LienFicheSerializer,
    RoleField,
    TournoisDuProfilSerializer,
    departement_cite,
    image_servie,
    jeux_cites,
    passage_servi,
    role_servi,
)
from apps.teams.lecture import Annuaire, FicheLue, LigneLue, Membre
from apps.teams.liens import PREFIXE
from apps.teams.models import Passage


class JoueurCiteSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    pseudo = serializers.CharField()
    nom = serializers.CharField(allow_null=True)
    image = ImageSerializer(allow_null=True)

    def to_representation(self, instance: Joueur) -> dict[str, Any]:
        return {
            "slug": instance.slug,
            "pseudo": instance.pseudo,
            "nom": instance.nom_complet,
            "image": image_servie(instance.image),
        }


class ClubCiteSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    sigle = serializers.CharField()

    def to_representation(self, instance: Association) -> dict[str, Any]:
        return {"slug": instance.slug, "nom": instance.nom, "sigle": instance.sigle}


class RoleTenuSerializer(serializers.Serializer[Any]):
    role = RoleField()
    capitaine = serializers.BooleanField()
    jeu = JeuCiteSerializer(allow_null=True)

    def to_representation(self, instance: Passage) -> dict[str, Any]:
        return role_servi(instance)


class MembreEffectifSerializer(serializers.Serializer[Any]):
    joueur = JoueurCiteSerializer()
    roles = RoleTenuSerializer(many=True)
    depuis = serializers.CharField(help_text="AAAA-MM")

    def to_representation(self, instance: Membre) -> dict[str, Any]:
        return {
            "joueur": JoueurCiteSerializer(instance.joueur).data,
            "roles": RoleTenuSerializer(instance.roles, many=True).data,
            "depuis": instance.depuis.strftime(MOIS),
        }


class PassageTeamSerializer(serializers.Serializer[Any]):
    role = RoleField()
    capitaine = serializers.BooleanField()
    jeu = JeuCiteSerializer(allow_null=True)
    entree = serializers.CharField(help_text="AAAA-MM")
    sortie = serializers.CharField(allow_null=True, help_text="AAAA-MM ; vide : passage actuel")
    joueur = JoueurCiteSerializer()

    def to_representation(self, instance: Passage) -> dict[str, Any]:
        return passage_servi(instance) | {"joueur": JoueurCiteSerializer(instance.joueur).data}


class FicheTeamSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    tag = serializers.CharField()
    logo = ImageSerializer(allow_null=True)
    ville = serializers.CharField()
    departement = DepartementCiteSerializer()
    jeux = JeuCiteSerializer(many=True)
    creation = serializers.CharField(allow_null=True, help_text="AAAA-MM")
    club = ClubCiteSerializer(allow_null=True)
    membres = serializers.IntegerField(help_text="Personnes de l'effectif actuel")
    non_affiches = serializers.IntegerField(help_text="Parmi elles, les personnes non affichées")
    effectif = MembreEffectifSerializer(many=True)
    passages = PassageTeamSerializer(many=True)
    absents_historique = serializers.IntegerField(help_text="Personnes absentes de l'historique")
    lien = LienFicheSerializer()
    tournois = TournoisDuProfilSerializer()

    def to_representation(self, instance: FicheLue) -> dict[str, Any]:
        team = instance.team
        return {
            "slug": team.slug,
            "nom": team.nom,
            "tag": team.tag,
            "logo": image_servie(team.logo),
            "ville": team.ville,
            "departement": departement_cite(team.departement),
            "jeux": jeux_cites(team),
            "creation": None if team.creation is None else team.creation.strftime(MOIS),
            "club": None if instance.club is None else ClubCiteSerializer(instance.club).data,
            "membres": instance.membres,
            "non_affiches": instance.non_affiches,
            "effectif": MembreEffectifSerializer(instance.effectif, many=True).data,
            "passages": PassageTeamSerializer(instance.passages, many=True).data,
            "absents_historique": instance.absents_historique,
            "lien": {"prefixe": PREFIXE, "code": instance.code_court},
            "tournois": TournoisDuProfilSerializer(instance.tournois, context=self.context).data,
        }


class LigneTeamSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    tag = serializers.CharField()
    logo = ImageSerializer(allow_null=True)
    ville = serializers.CharField()
    departement = DepartementCiteSerializer()
    jeux = JeuCiteSerializer(many=True)
    membres = serializers.IntegerField(help_text="Personnes de l'effectif actuel")
    creation = serializers.CharField(allow_null=True, help_text="AAAA-MM")
    tournois = serializers.IntegerField(help_text="Tournois en cours et terminés")

    def to_representation(self, instance: LigneLue) -> dict[str, Any]:
        team = instance.team
        return {
            "slug": team.slug,
            "nom": team.nom,
            "tag": team.tag,
            "logo": image_servie(team.logo),
            "ville": team.ville,
            "departement": departement_cite(team.departement),
            "jeux": jeux_cites(team),
            "membres": instance.membres,
            "creation": None if team.creation is None else team.creation.strftime(MOIS),
            "tournois": instance.tournois,
        }


class FiltresTeamsSerializer(serializers.Serializer[Any]):
    jeux = JeuCiteSerializer(many=True)
    villes = serializers.ListField(child=serializers.CharField())
    departements = DepartementCiteSerializer(many=True)

    def to_representation(self, instance: Annuaire) -> dict[str, Any]:
        return {
            "jeux": JeuCiteSerializer(instance.jeux, many=True).data,
            "villes": instance.villes,
            "departements": [departement_cite(cle) for cle in instance.departements],
        }


class AnnuaireTeamsSerializer(serializers.Serializer[Any]):
    base = serializers.IntegerField(help_text="Sans recherche ni filtre")
    total = serializers.IntegerField(help_text="Après recherche et filtres")
    page = serializers.IntegerField()
    par_page = serializers.IntegerField()
    teams = LigneTeamSerializer(many=True)
    filtres = FiltresTeamsSerializer()

    def to_representation(self, instance: Annuaire) -> dict[str, Any]:
        return {
            "base": instance.base,
            "total": instance.total,
            "page": instance.page,
            "par_page": instance.par_page,
            "teams": LigneTeamSerializer(instance.teams, many=True).data,
            "filtres": FiltresTeamsSerializer(instance).data,
        }
