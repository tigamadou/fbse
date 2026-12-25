"""Formes JSON des joueurs ; celles que les teams citent aussi sont ici.

Un nom de composant est le nom de la classe sans « Serializer ».
"""

from collections.abc import Mapping
from typing import Any

from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from apps.federation.models import Departement
from apps.images.models import Image
from apps.images.serializers import ImageSerializer
from apps.jeux.models import Jeu
from apps.joueurs.lecture import FicheLue
from apps.joueurs.liens import PREFIXE
from apps.joueurs.models import Joueur
from apps.teams.models import Passage, Team

MOIS = "%Y-%m"
# Énumération décrite en ligne : sous « oneOf », drf-spectacular n'en tire aucun composant nommé « role »
RoleField = extend_schema_field({"oneOf": [{"type": "string", "enum": list(Passage.Role.values)}]})(
    type("RolePassageField", (serializers.CharField,), {})
)


def image_servie(image: Image | None) -> Mapping[str, Any] | None:
    return None if image is None else ImageSerializer(image).data


class JeuCiteSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    code = serializers.CharField()

    def to_representation(self, instance: Jeu) -> dict[str, Any]:
        return {"slug": instance.slug, "nom": instance.nom, "code": instance.code}


class TeamCiteeSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    tag = serializers.CharField()

    def to_representation(self, instance: Team) -> dict[str, Any]:
        return {"slug": instance.slug, "nom": instance.nom, "tag": instance.tag}


class DepartementCiteSerializer(serializers.Serializer[Any]):
    cle = serializers.CharField()
    nom = serializers.CharField()


def departement_cite(cle: str) -> dict[str, str] | None:
    return {"cle": cle, "nom": str(Departement(cle).label)} if cle else None


class LienFicheSerializer(serializers.Serializer[Any]):
    prefixe = serializers.CharField()
    code = serializers.CharField(help_text="Vide : aucun lien")


class PassageJoueurSerializer(serializers.Serializer[Any]):
    role = RoleField()
    capitaine = serializers.BooleanField()
    jeu = JeuCiteSerializer(allow_null=True)
    entree = serializers.CharField(help_text="AAAA-MM")
    sortie = serializers.CharField(allow_null=True, help_text="AAAA-MM ; vide : passage actuel")
    team = TeamCiteeSerializer()

    def to_representation(self, instance: Passage) -> dict[str, Any]:
        return passage_servi(instance) | {"team": TeamCiteeSerializer(instance.team).data}


def role_servi(passage: Passage) -> dict[str, Any]:
    """Le passage vient avec son jeu."""
    return {
        "role": passage.role,
        "capitaine": passage.capitaine,
        "jeu": None if passage.jeu is None else JeuCiteSerializer(passage.jeu).data,
    }


def passage_servi(passage: Passage) -> dict[str, Any]:
    return role_servi(passage) | {
        "entree": passage.entree.strftime(MOIS),
        "sortie": None if passage.sortie is None else passage.sortie.strftime(MOIS),
    }


class GamertagSerializer(serializers.Serializer[Any]):
    plateforme = serializers.CharField()
    identifiant = serializers.CharField()


def jeux_cites(porteur: Joueur | Team) -> list[Any]:
    """`porteur.jeux` se précharge avec `jeu`."""
    return [JeuCiteSerializer(ligne.jeu).data for ligne in porteur.jeux.all()]


class FicheJoueurSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    pseudo = serializers.CharField()
    image = ImageSerializer(allow_null=True)
    departement = DepartementCiteSerializer(allow_null=True)
    jeux = JeuCiteSerializer(many=True)
    depuis = serializers.CharField(help_text="AAAA-MM")
    teams = TeamCiteeSerializer(many=True)
    gamertags = GamertagSerializer(many=True)
    passages = PassageJoueurSerializer(many=True)
    lien = LienFicheSerializer()

    def to_representation(self, instance: FicheLue) -> dict[str, Any]:
        joueur = instance.joueur
        return {
            "slug": joueur.slug,
            "pseudo": joueur.pseudo,
            "image": image_servie(joueur.image),
            "departement": departement_cite(joueur.departement),
            "jeux": jeux_cites(joueur),
            "depuis": joueur.depuis.strftime(MOIS),
            "teams": TeamCiteeSerializer(instance.teams, many=True).data,
            "gamertags": GamertagSerializer(joueur.gamertags, many=True).data,
            "passages": PassageJoueurSerializer(instance.passages, many=True).data,
            "lien": {"prefixe": PREFIXE, "code": instance.code_court},
        }


class ErreurFicheSerializer(serializers.Serializer[dict[str, str]]):
    detail = serializers.CharField()
