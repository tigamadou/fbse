"""Formes JSON de l'institution (spec 2b, § 16). `context["langue"]` est la langue **demandée**."""

from typing import Any

from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from apps.federation.lecture import CHIFFRES
from apps.federation.models import DateCle, Ligue
from apps.noyau.traduction import langue_servie, traduit

LANGUES = ["fr", "en"]


# Décrites en ligne : une énumération nommée « etat » ou « cle » se confondrait avec celle d'un autre lot
def _valeurs_fermees(nom: str, valeurs: list[str]) -> type[serializers.CharField]:
    champ = type(nom, (serializers.CharField,), {})
    return extend_schema_field({"oneOf": [{"type": "string", "enum": [valeur]} for valeur in valeurs]})(champ)


class LigueSerializer(serializers.Serializer[Ligue]):
    departement = serializers.CharField(source="get_departement_display", help_text="Nom du département")
    etat = _valeurs_fermees("EtatLigueField", Ligue.Etat.values)()
    role = _valeurs_fermees("RoleLigueField", [*Ligue.Role.values, ""])()
    responsable = serializers.CharField(help_text="Vide : personne")


class DateCleSerializer(serializers.Serializer[DateCle]):
    mois = serializers.CharField(help_text="AAAA-MM")
    titre = serializers.CharField()
    texte = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")

    def to_representation(self, instance: DateCle) -> dict[str, Any]:
        servie = langue_servie(instance, ["titre", "texte"], self.context["langue"])
        return {
            "mois": f"{instance.mois:%Y-%m}",
            "titre": traduit(instance, "titre", servie),
            "texte": traduit(instance, "texte", servie),
            "langue": servie,
        }


class ChiffreFederationSerializer(serializers.Serializer[tuple[str, int]]):
    cle = _valeurs_fermees("CleChiffreField", list(CHIFFRES))()
    valeur = serializers.IntegerField()

    def to_representation(self, instance: tuple[str, int]) -> dict[str, Any]:
        cle, valeur = instance
        return {"cle": cle, "valeur": valeur}


class PresentationSerializer(serializers.Serializer[Any]):
    dates = DateCleSerializer(many=True)
    chiffres = ChiffreFederationSerializer(many=True)
    ligues = LigueSerializer(many=True)
