"""Formes JSON des documents légaux (spec 2c, § 8).

`context["langue"]` est la langue **demandée** : la version est servie entière, dans une seule langue.
"""

from typing import Any

from drf_spectacular.utils import PolymorphicProxySerializer, extend_schema_field
from rest_framework import serializers

from apps.actualites.serializers import LANGUES, BlocListeSerializer, BlocParagrapheSerializer
from apps.legal.models import Version
from apps.noyau.traduction import langue_servie


# Énumération décrite en ligne : sous « anyOf » (un « allOf » seul serait replié), aucun composant nommé n'en est tiré,
# donc aucune collision de noms avec les autres apps
@extend_schema_field({"anyOf": [{"type": "string", "enum": list(Version.Cle.values)}]})
class DocumentField(serializers.CharField):
    pass


# « Bloc » est pris par les actualités, qui en permettent davantage
@extend_schema_field(
    PolymorphicProxySerializer(
        component_name="BlocLegal",
        serializers={"paragraphe": BlocParagrapheSerializer, "liste": BlocListeSerializer},
        resource_type_field_name="type",
        many=True,
    )
)
class CorpsLegalField(serializers.ListField):
    pass


class ArticleLegalSerializer(serializers.Serializer[Any]):
    cle = serializers.CharField(help_text="Ancre de l'article, la même dans les deux langues")
    titre = serializers.CharField()
    corps = CorpsLegalField()


class VersionLegaleSerializer(serializers.Serializer[Any]):
    document = DocumentField()
    numero = serializers.CharField()
    mis_a_jour_le = serializers.DateField()
    provisoire = serializers.BooleanField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")
    introduction = serializers.CharField()
    articles = ArticleLegalSerializer(many=True)

    def to_representation(self, instance: Version) -> dict[str, Any]:
        servie = langue_servie(instance, ["introduction", "articles"], self.context["langue"])
        return {
            "document": instance.document,
            "numero": instance.numero,
            "mis_a_jour_le": instance.mis_a_jour_le.isoformat(),
            "provisoire": instance.provisoire,
            "langue": servie,
            "introduction": getattr(instance, f"introduction_{servie}"),
            "articles": getattr(instance, f"articles_{servie}"),
        }


class ErreurVersionSerializer(serializers.Serializer[Any]):
    detail = serializers.CharField()
