"""Formes JSON des communautés (spec 3c, § 6). Ni l'adresse d'un groupe, ni le nom d'un responsable ou d'un membre."""

from typing import Any

from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from apps.communautes.lecture import Annuaire, LigneLue
from apps.communautes.liens import PREFIXE
from apps.communautes.models import Communaute
from apps.joueurs.serializers import (
    DepartementCiteSerializer,
    JeuCiteSerializer,
    LienFicheSerializer,
    departement_cite,
)
from apps.liens.externes import Service

# Énumération décrite en ligne : sous « oneOf », drf-spectacular n'en tire aucun composant nommé « type »
TypeField = extend_schema_field({"oneOf": [{"type": "string", "enum": list(Communaute.Type.values)}]})(
    type("TypeCommunauteField", (serializers.CharField,), {})
)


def _jeux(communaute: Communaute) -> list[Any]:
    """`communaute.jeux` se précharge avec `jeu`."""
    return [JeuCiteSerializer(ligne.jeu).data for ligne in communaute.jeux.all()]


def _commun(ligne: LigneLue) -> dict[str, Any]:
    communaute = ligne.communaute
    return {
        "slug": communaute.slug,
        "nom": communaute.nom,
        "sigle": communaute.sigle,
        "jeux": _jeux(communaute),
        "ville": communaute.ville_citee,
        "departement": departement_cite(communaute.departement),
        "type": communaute.type,
        "membres": communaute.membres,
        "lien": {"prefixe": PREFIXE, "code": ligne.code},
    }


class PlateformeLieeSerializer(serializers.Serializer[Any]):
    service = serializers.CharField()
    nom = serializers.CharField()


class LigneCommunauteSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    sigle = serializers.CharField()
    jeux = JeuCiteSerializer(many=True)
    ville = serializers.CharField(allow_null=True, help_text="Vide : nationale")
    departement = DepartementCiteSerializer(allow_null=True)
    type = TypeField()
    membres = serializers.IntegerField(help_text="Déclarés par la communauté")
    plateformes = PlateformeLieeSerializer(many=True, help_text="Liens publiés, dans l'ordre")
    lien = LienFicheSerializer()

    def to_representation(self, instance: LigneLue) -> dict[str, Any]:
        liens = instance.communaute.liens_controles
        return _commun(instance) | {
            "plateformes": [{"service": lien.service, "nom": str(Service(lien.service).label)} for lien in liens]
        }


class FiltresCommunautesSerializer(serializers.Serializer[Any]):
    jeux = JeuCiteSerializer(many=True)
    villes = serializers.ListField(child=serializers.CharField())
    departements = DepartementCiteSerializer(many=True)

    def to_representation(self, instance: Annuaire) -> dict[str, Any]:
        return {
            "jeux": JeuCiteSerializer(instance.filtre_jeux, many=True).data,
            "villes": instance.filtre_villes,
            "departements": [departement_cite(cle) for cle in instance.filtre_departements],
        }


class AnnuaireCommunautesSerializer(serializers.Serializer[Any]):
    base = serializers.IntegerField(help_text="Sans recherche ni filtre")
    total = serializers.IntegerField(help_text="Après recherche et filtres")
    page = serializers.IntegerField()
    par_page = serializers.IntegerField()
    membres = serializers.IntegerField(help_text="Membres déclarés, sans filtre")
    departements = serializers.IntegerField(help_text="Départements des communautés non nationales, sans filtre")
    communautes = LigneCommunauteSerializer(many=True)
    filtres = FiltresCommunautesSerializer()

    def to_representation(self, instance: Annuaire) -> dict[str, Any]:
        return {
            "base": instance.base,
            "total": instance.total,
            "page": instance.page,
            "par_page": instance.par_page,
            "membres": instance.membres,
            "departements": instance.departements,
            "communautes": LigneCommunauteSerializer(instance.communautes, many=True).data,
            "filtres": FiltresCommunautesSerializer(instance).data,
        }
