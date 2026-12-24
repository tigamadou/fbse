"""Formes JSON du contact (spec 2b, § 16). `context["langue"]` est la langue **demandée**."""

from typing import Any

from rest_framework import serializers

from apps.contact.models import Coordonnees, Question
from apps.noyau.traduction import langue_servie, traduit

LANGUES = ["fr", "en"]


class CoordonneesSerializer(serializers.Serializer[Coordonnees]):
    siege = serializers.CharField()
    courriel = serializers.CharField()
    telephone = serializers.CharField()
    whatsapp = serializers.CharField()
    horaires = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")
    latitude = serializers.FloatField(allow_null=True)
    longitude = serializers.FloatField(allow_null=True)

    def to_representation(self, instance: Coordonnees) -> dict[str, Any]:
        servie = langue_servie(instance, ["siege", "horaires"], self.context["langue"])
        return {
            "siege": traduit(instance, "siege", servie),
            "courriel": instance.courriel,
            "telephone": instance.telephone,
            "whatsapp": instance.whatsapp,
            "horaires": traduit(instance, "horaires", servie),
            "langue": servie,
            "latitude": instance.latitude,
            "longitude": instance.longitude,
        }


class QuestionSerializer(serializers.Serializer[Question]):
    question = serializers.CharField()
    reponse = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")

    def to_representation(self, instance: Question) -> dict[str, Any]:
        servie = langue_servie(instance, ["question", "reponse"], self.context["langue"])
        return {
            "question": traduit(instance, "question", servie),
            "reponse": traduit(instance, "reponse", servie),
            "langue": servie,
        }


class ContactSerializer(serializers.Serializer[Any]):
    coordonnees = CoordonneesSerializer(allow_null=True)
    questions = QuestionSerializer(many=True)

    def to_representation(self, instance: dict[str, Any]) -> dict[str, Any]:
        coordonnees: Coordonnees | None = instance["coordonnees"]
        return {
            "coordonnees": None
            if coordonnees is None
            else CoordonneesSerializer(coordonnees, context=self.context).data,
            "questions": QuestionSerializer(instance["questions"], many=True, context=self.context).data,
        }
