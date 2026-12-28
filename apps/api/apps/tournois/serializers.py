"""Forme JSON des tournois d'un lieu ou d'une communauté (spec 3c, § 8). `context["langue"]` est la langue demandée."""

from typing import Any

from rest_framework import serializers

from apps.jeux.serializers import JeuTournoiAnnonceSerializer, JeuTournoiPasseSerializer
from apps.tournois.lecture import Rattaches


class RattachesSerializer(serializers.Serializer[Any]):
    nombre = serializers.IntegerField(help_text="Tournois en cours et terminés")
    a_venir = JeuTournoiAnnonceSerializer(many=True)
    passes = JeuTournoiPasseSerializer(many=True)

    def to_representation(self, instance: Rattaches) -> dict[str, Any]:
        return {
            "nombre": instance.nombre,
            "a_venir": JeuTournoiAnnonceSerializer(instance.a_venir, many=True, context=self.context).data,
            "passes": JeuTournoiPasseSerializer(instance.passes, many=True, context=self.context).data,
        }
