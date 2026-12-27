"""Forme JSON de l'accueil (spec 2a, § 14). `context["langue"]` est la langue **demandée**.

Les composants sont préfixés « Accueil » : aucun ne se confond avec celui d'un autre lot.
"""

from typing import Any

from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from apps.actualites.serializers import LANGUES, ArticleResumeSerializer
from apps.images.serializers import ImageSerializer
from apps.noyau.traduction import langue_servie, traduit
from apps.tournois.models import Tournoi

STATUTS_PUBLICS = ["en-cours", "a-venir"]


class AccueilChiffreSerializer(serializers.Serializer[Any]):
    cle = serializers.CharField()
    valeur = serializers.IntegerField()


class AccueilTournoiSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    code = serializers.CharField(help_text="Code du premier jeu ; vide s'il n'y en a pas")
    statut = serializers.SerializerMethodField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")
    image = ImageSerializer(allow_null=True)

    # Un choix par valeur : drf-spectacular extrait toute énumération posée sur la propriété, et une énumération
    # « statut » de plus renommerait celle de la route de santé
    @extend_schema_field({"oneOf": [{"type": "string", "enum": [valeur]} for valeur in STATUTS_PUBLICS]})
    def get_statut(self, tournoi: Tournoi) -> str:
        return "en-cours" if tournoi.statut == Tournoi.Statut.EN_COURS else "a-venir"

    def to_representation(self, instance: Tournoi) -> dict[str, Any]:
        # Même règle que le tournoi lié d'un article : une seule langue par tournoi sur tout le site
        servie = langue_servie(instance, ["nom", "lieu"], self.context["langue"])
        jeu = instance.premier_jeu
        image = instance.image
        return {
            "slug": instance.slug,
            "nom": traduit(instance, "nom", servie),
            "code": "" if jeu is None else jeu.code,
            "statut": self.get_statut(instance),
            "langue": servie,
            "image": None if image is None else ImageSerializer(image).data,
        }


class AccueilJeuSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    code = serializers.CharField()
    image = ImageSerializer(allow_null=True)


class AccueilCommunauteSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    sigle = serializers.CharField()
    jeux = serializers.ListField(
        child=serializers.CharField(), source="noms_jeux", help_text="Noms courts, dans l'ordre saisi"
    )
    ville = serializers.CharField(source="ville_citee", allow_null=True, help_text="Vide : nationale")
    membres = serializers.IntegerField()
    plateformes = serializers.ListField(child=serializers.CharField(), source="noms_plateformes")
    image = ImageSerializer(allow_null=True)


class AccueilAssociationSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    sigle = serializers.CharField()
    image = ImageSerializer(allow_null=True)


class AccueilPartenaireSerializer(serializers.Serializer[Any]):
    nom = serializers.CharField()
    lien = serializers.CharField(help_text="Vide : pas de lien")
    image = ImageSerializer(allow_null=True)


class AccueilSerializer(serializers.Serializer[Any]):
    carrousel = ArticleResumeSerializer(many=True)
    actualites = ArticleResumeSerializer(many=True)
    chiffres = AccueilChiffreSerializer(many=True)
    tournois = AccueilTournoiSerializer(many=True)
    jeux = AccueilJeuSerializer(many=True)
    communautes = AccueilCommunauteSerializer(many=True)
    associations = AccueilAssociationSerializer(many=True)
    partenaires = AccueilPartenaireSerializer(many=True)
