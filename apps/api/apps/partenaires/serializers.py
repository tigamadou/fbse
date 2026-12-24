"""Formes JSON de la page des partenaires (spec 2b, § 16).

`context["langue"]` est la langue **demandée** : la langue servie se calcule partenaire par partenaire.
"""

from typing import Any

from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from apps.actualites.serializers import LANGUES
from apps.images.serializers import ImageSerializer
from apps.noyau.traduction import langue_servie, traduit
from apps.partenaires.models import Partenaire


class PartenaireSerializer(serializers.Serializer[Partenaire]):
    nom = serializers.CharField()
    description = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")
    lien = serializers.CharField(help_text="Vide : pas de site")
    image = ImageSerializer(allow_null=True)

    def to_representation(self, instance: Partenaire) -> dict[str, Any]:
        servie = langue_servie(instance, ["description"], self.context["langue"])
        image = instance.image
        return {
            "nom": instance.nom,
            "description": traduit(instance, "description", servie),
            "langue": servie,
            "lien": instance.lien,
            "image": None if image is None else ImageSerializer(image).data,
        }


class NiveauPartenairesSerializer(serializers.Serializer[Any]):
    cle = serializers.SerializerMethodField()
    partenaires = PartenaireSerializer(many=True)

    # Un choix par valeur, comme AccueilTournoiSerializer.get_statut : une énumération « cle » ne serait pas nommable
    @extend_schema_field({"oneOf": [{"type": "string", "enum": [niveau]} for niveau in Partenaire.Niveau.values]})
    def get_cle(self, niveau: dict[str, Any]) -> str:
        return str(niveau["cle"])


class PartenairesSerializer(serializers.Serializer[Any]):
    niveaux = NiveauPartenairesSerializer(many=True)
