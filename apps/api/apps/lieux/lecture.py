"""Lecture des lieux : seuls les publiés sortent."""

from django.db.models import QuerySet

from apps.lieux.models import Lieu


def publies() -> QuerySet[Lieu]:
    return Lieu.objects.filter(publie=True)
