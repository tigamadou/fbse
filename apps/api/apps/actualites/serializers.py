"""Formes JSON des actualités (spec 2a, § 14).

`context["langue"]` est la langue **demandée** : la langue servie se calcule article par article. Les articles se
chargent avec `select_related("image")`.
"""

from collections.abc import Mapping
from typing import Any

from drf_spectacular.utils import PolymorphicProxySerializer, extend_schema_field
from rest_framework import serializers

from apps.actualites.blocs import ALIGNEMENTS, NIVEAUX, identifiants_images
from apps.actualites.lecture import code_courant, langue_article, lies, minutes
from apps.actualites.liens import PREFIXE
from apps.actualites.models import Article
from apps.images.models import Image
from apps.images.serializers import ImageSerializer
from apps.noyau.traduction import Langue, traduit
from apps.tournois.lecture import langue_du_tournoi, lieu_affiche
from apps.tournois.models import Tournoi

LANGUES = ["fr", "en"]
TOURNOIS_MASQUES = (Tournoi.Statut.BROUILLON, Tournoi.Statut.ANNULE)


# Le type de chaque bloc est décrit en ligne : six énumérations nommées « type » se confondraient
def _type_de_bloc(nature: str) -> type[serializers.CharField]:
    nom = f"Type{nature.capitalize()}Field"
    champ = type(nom, (serializers.CharField,), {})
    return extend_schema_field({"type": "string", "enum": [nature]})(champ)


@extend_schema_field({"type": "integer", "enum": list(NIVEAUX)})
class NiveauField(serializers.IntegerField):
    pass


class SegmentSerializer(serializers.Serializer[Any]):
    texte = serializers.CharField()
    gras = serializers.BooleanField(required=False)
    italique = serializers.BooleanField(required=False)
    lien = serializers.CharField(required=False)


class BlocParagrapheSerializer(serializers.Serializer[Any]):
    type = _type_de_bloc("paragraphe")()
    texte = SegmentSerializer(many=True)


class BlocIntertitreSerializer(serializers.Serializer[Any]):
    type = _type_de_bloc("intertitre")()
    niveau = NiveauField()
    texte = serializers.CharField()


class BlocCitationSerializer(serializers.Serializer[Any]):
    type = _type_de_bloc("citation")()
    texte = SegmentSerializer(many=True)
    auteur = serializers.CharField()


class BlocListeSerializer(serializers.Serializer[Any]):
    type = _type_de_bloc("liste")()
    numerotee = serializers.BooleanField()
    elements = serializers.ListField(child=SegmentSerializer(many=True))


class ColonneTableauSerializer(serializers.Serializer[Any]):
    titre = serializers.CharField()
    alignement = serializers.ChoiceField(choices=ALIGNEMENTS)


class BlocTableauSerializer(serializers.Serializer[Any]):
    type = _type_de_bloc("tableau")()
    colonnes = ColonneTableauSerializer(many=True)
    lignes = serializers.ListField(child=serializers.ListField(child=serializers.CharField()))


class BlocImageSerializer(serializers.Serializer[Any]):
    type = _type_de_bloc("image")()
    image = ImageSerializer()
    description = serializers.CharField()
    legende = serializers.CharField()
    credit = serializers.CharField()


@extend_schema_field(
    PolymorphicProxySerializer(
        component_name="Bloc",
        serializers={
            "paragraphe": BlocParagrapheSerializer,
            "intertitre": BlocIntertitreSerializer,
            "citation": BlocCitationSerializer,
            "liste": BlocListeSerializer,
            "tableau": BlocTableauSerializer,
            "image": BlocImageSerializer,
        },
        resource_type_field_name="type",
        many=True,
    )
)
class CorpsField(serializers.ListField):
    pass


def _image(image: Image | None) -> Mapping[str, Any] | None:
    return None if image is None else ImageSerializer(image).data


def _corps(blocs: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Blocs enregistrés, la clé de chaque image remplacée par l'image ; un bloc dont elle a disparu est omis."""
    images = Image.objects.in_bulk(identifiants_images(blocs))
    servis = []
    for bloc in blocs:
        if bloc["type"] != "image":
            servis.append(bloc)
        elif bloc["image"] in images:
            servis.append(bloc | {"image": _image(images[bloc["image"]])})
    return servis


class TournoiLieSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    code = serializers.CharField(help_text="Code du premier jeu ; vide s'il n'y en a pas")
    debut = serializers.DateField()
    lieu = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")


def _tournoi(tournoi: Tournoi | None, demandee: Langue) -> Mapping[str, Any] | None:
    if tournoi is None or tournoi.statut in TOURNOIS_MASQUES:
        return None
    servie = langue_du_tournoi(tournoi, demandee)
    jeu = tournoi.premier_jeu
    return TournoiLieSerializer(
        {
            "slug": tournoi.slug,
            "nom": traduit(tournoi, "nom", servie),
            "code": "" if jeu is None else jeu.code,
            "debut": tournoi.debut,
            "lieu": lieu_affiche(tournoi, servie),
            "langue": servie,
        }
    ).data


class ArticleResumeSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    categorie = serializers.ChoiceField(choices=Article.Categorie.values)
    titre = serializers.CharField()
    chapo = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")
    publie_le = serializers.DateTimeField()
    minutes = serializers.IntegerField(help_text="Temps de lecture")
    image = ImageSerializer(allow_null=True)

    def to_representation(self, instance: Article) -> dict[str, Any]:
        servie = langue_article(instance, self.context["langue"])
        return {
            "slug": instance.slug,
            "categorie": instance.categorie,
            "titre": traduit(instance, "titre", servie),
            "chapo": traduit(instance, "chapo", servie),
            "langue": servie,
            "publie_le": self.fields["publie_le"].to_representation(instance.publie_le),
            "minutes": minutes(instance, servie),
            "image": _image(instance.image),
        }


class LienArticleSerializer(serializers.Serializer[Any]):
    prefixe = serializers.CharField()
    code = serializers.CharField()


class ArticleSerializer(ArticleResumeSerializer):
    description_photo = serializers.CharField()
    legende = serializers.CharField()
    credit = serializers.CharField()
    signature = serializers.CharField()
    corps = CorpsField()
    tournoi = TournoiLieSerializer(allow_null=True)
    lies = ArticleResumeSerializer(many=True)
    lien = LienArticleSerializer()

    def to_representation(self, instance: Article) -> dict[str, Any]:
        resume = super().to_representation(instance)
        servie: Langue = resume["langue"]
        avec_photo = instance.image is not None
        return resume | {
            "description_photo": traduit(instance, "description_photo", servie) if avec_photo else "",
            "legende": traduit(instance, "legende", servie) if avec_photo else "",
            "credit": instance.credit if avec_photo else "",
            "signature": instance.signature,
            "corps": _corps(getattr(instance, f"corps_{servie}")),
            "tournoi": _tournoi(instance.tournoi, self.context["langue"]),
            "lies": ArticleResumeSerializer(lies(instance), many=True, context=self.context).data,
            "lien": {"prefixe": PREFIXE, "code": code_courant(instance)},
        }


class ListeActualitesSerializer(serializers.Serializer[Any]):
    vedette = ArticleResumeSerializer(allow_null=True)
    articles = ArticleResumeSerializer(many=True)
    page = serializers.IntegerField()
    par_page = serializers.IntegerField()
    total = serializers.IntegerField(help_text="La vedette n'est pas comptée")


class ErreurArticleSerializer(serializers.Serializer[dict[str, str]]):
    detail = serializers.CharField()
