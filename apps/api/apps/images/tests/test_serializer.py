from dataclasses import dataclass
from typing import Any

import pytest
from django.urls import path
from drf_spectacular.generators import SchemaGenerator
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.images.models import Image
from apps.images.serializers import ImageSerializer
from apps.images.services import enregistrer_image
from apps.images.tests.fabriques import octets_image


@pytest.mark.django_db
def test_la_forme_est_celle_du_contrat() -> None:
    data = ImageSerializer(enregistrer_image(octets_image(800, 600))).data

    assert set(data) == {"adresse", "largeur", "hauteur", "partage", "declinaisons"}
    assert data["adresse"].startswith("/media/images/")
    assert data["partage"].startswith("/media/images/")
    assert (data["largeur"], data["hauteur"]) == (800, 600)
    dossier = data["adresse"].rsplit("/", 1)[0]
    assert data["declinaisons"] == [
        {"largeur": largeur, "adresse": f"{dossier}/{largeur}.webp"} for largeur in (480, 768, 800)
    ]


def test_le_serialiseur_ne_fait_aucune_requete() -> None:
    image = Image(dossier="images/x", largeurs_hauteurs=[[480, 270]])

    # Sans django_db, toute requête ferait échouer le test
    assert ImageSerializer(image).data["adresse"] == "/media/images/x/480.webp"


def test_une_image_absente_vaut_null() -> None:
    @dataclass
    class Article:
        photo: Image | None = None

    class ArticleSerializer(serializers.Serializer[Any]):
        photo = ImageSerializer(allow_null=True)

    assert ArticleSerializer(Article()).data == {"photo": None}


def test_le_composant_openapi_s_appelle_image() -> None:
    class Vue(APIView):
        permission_classes = [AllowAny]

        @extend_schema(responses=ImageSerializer)
        def get(self, request: Request) -> Response:
            raise NotImplementedError

    # drf-spectacular n'annote pas son générateur
    schema = SchemaGenerator(patterns=[path("image", Vue.as_view())]).get_schema(request=None, public=True)  # type: ignore[no-untyped-call]

    composants = schema["components"]["schemas"]
    assert set(composants["Image"]["required"]) == {"adresse", "largeur", "hauteur", "partage", "declinaisons"}
    assert composants["Image"]["properties"]["declinaisons"]["items"] == {"$ref": "#/components/schemas/Declinaison"}
