"""Formes JSON des communautés (spec 3c, § 6). Ni l'adresse d'un groupe, ni le nom d'un responsable ou d'un membre."""

from typing import Any

from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from apps.actualites.serializers import LANGUES
from apps.communautes.lecture import Annuaire, FicheLue, LigneLue
from apps.communautes.liens import PREFIXE
from apps.communautes.models import Communaute
from apps.images.serializers import ImageSerializer
from apps.joueurs.serializers import (
    DepartementCiteSerializer,
    JeuCiteSerializer,
    LienFicheSerializer,
    departement_cite,
    image_servie,
)
from apps.liens.externes import Service
from apps.noyau.traduction import langue_servie, traduit
from apps.tournois.serializers import RattachesSerializer

# Énumération décrite en ligne : sous « oneOf », drf-spectacular n'en tire aucun composant nommé « type »
TypeField = extend_schema_field({"oneOf": [{"type": "string", "enum": list(Communaute.Type.values)}]})(
    type("TypeCommunauteField", (serializers.CharField,), {})
)


def _jeux(communaute: Communaute) -> list[Any]:
    """`communaute.jeux` se précharge avec `jeu`."""
    return [JeuCiteSerializer(ligne.jeu).data for ligne in communaute.jeux.all()]


def _commun(ligne: LigneLue) -> dict[str, Any]:
    communaute = ligne.communaute
    return {
        "slug": communaute.slug,
        "nom": communaute.nom,
        "sigle": communaute.sigle,
        "jeux": _jeux(communaute),
        "ville": communaute.ville_citee,
        "departement": departement_cite(communaute.departement),
        "type": communaute.type,
        "membres": communaute.membres,
        "lien": {"prefixe": PREFIXE, "code": ligne.code},
    }


class PlateformeLieeSerializer(serializers.Serializer[Any]):
    service = serializers.CharField()
    nom = serializers.CharField()


class LigneCommunauteSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    sigle = serializers.CharField()
    jeux = JeuCiteSerializer(many=True)
    ville = serializers.CharField(allow_null=True, help_text="Vide : nationale")
    departement = DepartementCiteSerializer(allow_null=True)
    type = TypeField()
    membres = serializers.IntegerField(help_text="Déclarés par la communauté")
    plateformes = PlateformeLieeSerializer(many=True, help_text="Liens publiés, dans l'ordre")
    lien = LienFicheSerializer()

    def to_representation(self, instance: LigneLue) -> dict[str, Any]:
        liens = instance.communaute.liens_controles
        return _commun(instance) | {
            "plateformes": [{"service": lien.service, "nom": str(Service(lien.service).label)} for lien in liens]
        }


class FiltresCommunautesSerializer(serializers.Serializer[Any]):
    jeux = JeuCiteSerializer(many=True)
    villes = serializers.ListField(child=serializers.CharField())
    departements = DepartementCiteSerializer(many=True)

    def to_representation(self, instance: Annuaire) -> dict[str, Any]:
        return {
            "jeux": JeuCiteSerializer(instance.filtre_jeux, many=True).data,
            "villes": instance.filtre_villes,
            "departements": [departement_cite(cle) for cle in instance.filtre_departements],
        }


class AnnuaireCommunautesSerializer(serializers.Serializer[Any]):
    base = serializers.IntegerField(help_text="Sans recherche ni filtre")
    total = serializers.IntegerField(help_text="Après recherche et filtres")
    page = serializers.IntegerField()
    par_page = serializers.IntegerField()
    membres = serializers.IntegerField(help_text="Membres déclarés, sans filtre")
    departements = serializers.IntegerField(help_text="Départements des communautés non nationales, sans filtre")
    communautes = LigneCommunauteSerializer(many=True)
    filtres = FiltresCommunautesSerializer()

    def to_representation(self, instance: Annuaire) -> dict[str, Any]:
        return {
            "base": instance.base,
            "total": instance.total,
            "page": instance.page,
            "par_page": instance.par_page,
            "membres": instance.membres,
            "departements": instance.departements,
            "communautes": LigneCommunauteSerializer(instance.communautes, many=True).data,
            "filtres": FiltresCommunautesSerializer(instance).data,
        }


class LienCommunauteSerializer(serializers.Serializer[Any]):
    service = serializers.CharField()
    nom = serializers.CharField()
    precision = serializers.CharField()
    controle = serializers.DateField(help_text="Dernier contrôle du lien")


class LieuCiteSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()


class FicheCommunauteSerializer(serializers.Serializer[Any]):
    """`context["langue"]` est la langue **demandée**."""

    slug = serializers.CharField()
    nom = serializers.CharField()
    sigle = serializers.CharField()
    jeux = JeuCiteSerializer(many=True)
    ville = serializers.CharField(allow_null=True, help_text="Vide : nationale")
    departement = DepartementCiteSerializer(allow_null=True)
    type = TypeField()
    membres = serializers.IntegerField(help_text="Déclarés par la communauté")
    lien = LienFicheSerializer()
    image = ImageSerializer(allow_null=True)
    presentation = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue servie de la présentation et des précisions")
    creation = serializers.IntegerField(allow_null=True, help_text="Année")
    lieu = LieuCiteSerializer(allow_null=True)
    liens = LienCommunauteSerializer(many=True)
    tournois = RattachesSerializer()
    similaires = LigneCommunauteSerializer(many=True)

    def to_representation(self, instance: FicheLue) -> dict[str, Any]:
        communaute, demandee = instance.ligne.communaute, self.context["langue"]
        liens = communaute.liens_controles
        # Une seule langue pour la page : un texte sans anglais la rend toute en français
        servie = langue_servie(communaute, ["presentation"], demandee)
        if any(langue_servie(lien, ["precision"], demandee) == "fr" for lien in liens):
            servie = "fr"
        lieu = instance.lieu
        return _commun(instance.ligne) | {
            "image": image_servie(instance.image),
            "presentation": traduit(communaute, "presentation", servie),
            "langue": servie,
            "creation": communaute.creation,
            "lieu": None if lieu is None else {"slug": lieu.slug, "nom": lieu.nom},
            "liens": [
                {
                    "service": lien.service,
                    "nom": str(Service(lien.service).label),
                    "precision": traduit(lien, "precision", servie),
                    # Jamais nulle : seuls les liens contrôlés sont chargés
                    "controle": str(lien.controle_le),
                }
                for lien in liens
            ],
            "tournois": RattachesSerializer(instance.tournois, context=self.context).data,
            "similaires": LigneCommunauteSerializer(instance.similaires, many=True).data,
        }
