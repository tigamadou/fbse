"""Formes JSON des textes officiels (spec 2b, § 16).

`context["langue"]` est la langue **demandée** : la langue servie se calcule document par document.
"""

from collections.abc import Sequence
from typing import Any, get_args

from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from apps.noyau.traduction import langue_servie, traduit
from apps.textes.fichiers import Format
from apps.textes.models import Document, LangueFichier

LANGUES = ["fr", "en"]


# Énumérations réellement en ligne : sous « anyOf » (un « allOf » seul serait replié), aucun composant nommé n'en est
# tiré. Sinon « cle » et « famille », ou « langue » et « langue_fichier », donneraient deux noms aux mêmes choix, et
# « cle » changerait de nom avec les autres apps : make generate échouerait
def _enumeration(nom: str, valeurs: Sequence[str]) -> type[serializers.CharField]:
    champ = type(nom, (serializers.CharField,), {})
    return extend_schema_field({"anyOf": [{"type": "string", "enum": list(valeurs)}]})(champ)


FamilleField = _enumeration("FamilleField", Document.Famille.values)
FormatField = _enumeration("FormatField", get_args(Format))
LangueFichierField = _enumeration("LangueFichierField", LangueFichier.values)


class TotalFamilleSerializer(serializers.Serializer[Any]):
    cle = FamilleField()
    total = serializers.IntegerField(help_text="Textes publiés de la famille, sans filtre ni recherche")


class TexteOfficielSerializer(serializers.Serializer[Any]):
    famille = FamilleField()
    titre = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")
    version = serializers.CharField(help_text="Vide s'il n'y en a pas")
    adopte_le = serializers.DateField()
    format = FormatField()
    taille = serializers.IntegerField(help_text="En octets")
    langue_fichier = LangueFichierField()
    adresse = serializers.CharField(help_text="Téléchargement du fichier")

    def to_representation(self, instance: Document) -> dict[str, Any]:
        servie = langue_servie(instance, ["titre"], self.context["langue"])
        return {
            "famille": instance.famille,
            "titre": traduit(instance, "titre", servie),
            "langue": servie,
            "version": instance.version,
            "adopte_le": instance.adopte_le.isoformat(),
            "format": instance.format,
            "taille": instance.taille,
            "langue_fichier": instance.langue_fichier,
            "adresse": instance.adresse,
        }


class TextesSerializer(serializers.Serializer[Any]):
    total = serializers.IntegerField(help_text="Suit le filtre et la recherche")
    familles = TotalFamilleSerializer(many=True)
    documents = TexteOfficielSerializer(many=True)
