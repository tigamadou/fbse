"""Forme JSON d'une image. À imbriquer avec allow_null=True quand la photo est facultative.

La vue charge l'image par select_related : le sérialiseur ne fait aucune requête.
"""

from typing import Any

from rest_framework import serializers

from apps.images.models import Image


class DeclinaisonSerializer(serializers.Serializer[Any]):
    largeur = serializers.IntegerField()
    adresse = serializers.CharField()


class ImageSerializer(serializers.Serializer[Image]):
    adresse = serializers.CharField()
    largeur = serializers.IntegerField()
    hauteur = serializers.IntegerField()
    partage = serializers.CharField()
    declinaisons = DeclinaisonSerializer(many=True)
