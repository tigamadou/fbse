"""Forme JSON de l'accueil (spec 2a, § 14). `context["langue"]` est la langue **demandée**."""

from typing import Any

from rest_framework import serializers

from apps.actualites.serializers import ArticleResumeSerializer


class AccueilSerializer(serializers.Serializer[Any]):
    carrousel = ArticleResumeSerializer(many=True)
    actualites = ArticleResumeSerializer(many=True)
