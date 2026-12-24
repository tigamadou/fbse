"""Formes JSON du contact (spec 2b, § 16). `context["langue"]` est la langue **demandée**."""

from typing import Any

from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from apps.contact.models import Coordonnees, Objet, Question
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


# Les sérialiseurs qui suivent ne servent qu'au schéma : la saisie est contrôlée par `validation.py`


# Décrit en ligne : une énumération nommée « objet » se confondrait avec celle d'un autre lot
@extend_schema_field({"oneOf": [{"type": "string", "enum": [objet]} for objet in Objet.values]})
class ObjetField(serializers.CharField):
    pass


class EnvoiSerializer(serializers.Serializer[Any]):
    objet = ObjetField()
    media = serializers.CharField(required=False, help_text="Objet « presse » : obligatoire")
    page_concernee = serializers.CharField(required=False, help_text="Objet « signalement » seulement")
    nom = serializers.CharField()
    courriel = serializers.CharField()
    message = serializers.CharField()
    accord = serializers.BooleanField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue de l'accusé de réception")
    site_web = serializers.CharField(required=False, help_text="Champ piège : laisser vide")


class ReferenceSerializer(serializers.Serializer[Any]):
    reference = serializers.CharField()


def _codes() -> serializers.ListField:
    return serializers.ListField(
        child=serializers.CharField(), required=False, help_text="obligatoire, trop_court, trop_long ou invalide"
    )


class ErreursEnvoiSerializer(serializers.Serializer[Any]):
    corps = _codes()
    objet = _codes()
    media = _codes()
    page_concernee = _codes()
    nom = _codes()
    courriel = _codes()
    message = _codes()
    accord = _codes()
    langue = _codes()
