"""Formes JSON des joueurs ; celles que les teams citent aussi sont ici.

Un nom de composant est le nom de la classe sans « Serializer ».
"""

from collections.abc import Mapping
from typing import Any, get_args

from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from apps.federation.models import Departement
from apps.images.models import Image
from apps.images.serializers import ImageSerializer
from apps.inscriptions.joues import Joue, PageJouee, Resume
from apps.jeux.models import Jeu
from apps.joueurs.lecture import Annuaire, FicheLue, LigneLue
from apps.joueurs.liens import PREFIXE
from apps.joueurs.models import Joueur
from apps.noyau.traduction import Langue, traduit
from apps.teams.models import Passage, Team
from apps.tournois.lecture import langue_du_tournoi, statut_public

MOIS = "%Y-%m"
# Énumération décrite en ligne : sous « oneOf », drf-spectacular n'en tire aucun composant nommé « role »
RoleField = extend_schema_field({"oneOf": [{"type": "string", "enum": list(Passage.Role.values)}]})(
    type("RolePassageField", (serializers.CharField,), {})
)


def _un_de_chaque(nom: str, valeurs: tuple[str, ...]) -> type[serializers.CharField]:
    """Énumération en ligne, une valeur par choix : aucun composant nommé."""
    champ = type(nom, (serializers.CharField,), {})
    return extend_schema_field({"oneOf": [{"type": "string", "enum": [valeur]} for valeur in valeurs]})(champ)


StatutJoueField = _un_de_chaque("StatutJoueField", ("en-cours", "termine"))
LangueJoueField = _un_de_chaque("LangueJoueField", get_args(Langue))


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


class TournoiJoueSerializer(serializers.Serializer[Any]):
    """`context["langue"]` est la langue demandée."""

    slug = serializers.CharField()
    nom = serializers.CharField()
    langue = LangueJoueField()
    debut = serializers.DateField()
    fin = serializers.DateField()
    statut = StatutJoueField()
    jeux = JeuCiteSerializer(many=True)
    team = TeamCiteeSerializer(allow_null=True, help_text="Celle qui alignait le joueur ; vide pour une team")

    def to_representation(self, instance: Joue) -> dict[str, Any]:
        tournoi = instance.tournoi
        langue = langue_du_tournoi(tournoi, self.context["langue"])
        return {
            "slug": tournoi.slug,
            "nom": traduit(tournoi, "nom", langue),
            "langue": langue,
            "debut": tournoi.debut.isoformat(),
            "fin": tournoi.fin.isoformat(),
            "statut": statut_public(tournoi),
            "jeux": [JeuCiteSerializer(liaison.jeu).data for liaison in tournoi.liaisons.all()],
            "team": None if instance.team is None else TeamCiteeSerializer(instance.team).data,
        }


class TournoisDuProfilSerializer(serializers.Serializer[Any]):
    nombre = serializers.IntegerField(help_text="Tournois en cours et terminés")
    derniers = TournoiJoueSerializer(many=True, help_text="Les dix plus récents")

    def to_representation(self, instance: Resume) -> dict[str, Any]:
        return {
            "nombre": instance.nombre,
            "derniers": TournoiJoueSerializer(instance.derniers, many=True, context=self.context).data,
        }


class TournoisJouesSerializer(serializers.Serializer[Any]):
    """La page des tournois joués d'un joueur ou d'une team."""

    base = serializers.IntegerField(help_text="Égal au total : la page n'a aucun filtre")
    total = serializers.IntegerField()
    page = serializers.IntegerField()
    par_page = serializers.IntegerField()
    tournois = TournoiJoueSerializer(many=True)

    def to_representation(self, instance: PageJouee) -> dict[str, Any]:
        return {
            "base": instance.total,
            "total": instance.total,
            "page": instance.page,
            "par_page": instance.par_page,
            "tournois": TournoiJoueSerializer(instance.tournois, many=True, context=self.context).data,
        }


class FicheJoueurSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    pseudo = serializers.CharField()
    nom = serializers.CharField(allow_null=True)
    image = ImageSerializer(allow_null=True)
    departement = DepartementCiteSerializer(allow_null=True)
    jeux = JeuCiteSerializer(many=True)
    depuis = serializers.CharField(help_text="AAAA-MM")
    teams = TeamCiteeSerializer(many=True)
    gamertags = GamertagSerializer(many=True)
    passages = PassageJoueurSerializer(many=True)
    lien = LienFicheSerializer()
    tournois = TournoisDuProfilSerializer()

    def to_representation(self, instance: FicheLue) -> dict[str, Any]:
        joueur = instance.joueur
        return {
            "slug": joueur.slug,
            "pseudo": joueur.pseudo,
            "nom": joueur.nom_complet,
            "image": image_servie(joueur.image),
            "departement": departement_cite(joueur.departement),
            "jeux": jeux_cites(joueur),
            "depuis": joueur.depuis.strftime(MOIS),
            "teams": TeamCiteeSerializer(instance.teams, many=True).data,
            "gamertags": GamertagSerializer(joueur.gamertags, many=True).data,
            "passages": PassageJoueurSerializer(instance.passages, many=True).data,
            "lien": {"prefixe": PREFIXE, "code": instance.code_court},
            "tournois": TournoisDuProfilSerializer(instance.tournois, context=self.context).data,
        }


class LigneJoueurSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    pseudo = serializers.CharField()
    nom = serializers.CharField(allow_null=True)
    image = ImageSerializer(allow_null=True)
    departement = DepartementCiteSerializer(allow_null=True)
    teams = TeamCiteeSerializer(many=True)
    jeux = JeuCiteSerializer(many=True)
    tournois = serializers.IntegerField(help_text="Tournois en cours et terminés")

    def to_representation(self, instance: LigneLue) -> dict[str, Any]:
        joueur = instance.joueur
        return {
            "slug": joueur.slug,
            "pseudo": joueur.pseudo,
            "nom": joueur.nom_complet,
            "image": image_servie(joueur.image),
            "departement": departement_cite(joueur.departement),
            "teams": TeamCiteeSerializer(instance.teams, many=True).data,
            "jeux": jeux_cites(joueur),
            "tournois": instance.tournois,
        }


class FiltresJoueursSerializer(serializers.Serializer[Any]):
    jeux = JeuCiteSerializer(many=True)
    departements = DepartementCiteSerializer(many=True)
    teams = TeamCiteeSerializer(many=True)

    def to_representation(self, instance: Annuaire) -> dict[str, Any]:
        return {
            "jeux": JeuCiteSerializer(instance.jeux, many=True).data,
            "departements": [departement_cite(cle) for cle in instance.departements],
            "teams": TeamCiteeSerializer(instance.teams, many=True).data,
        }


class AnnuaireJoueursSerializer(serializers.Serializer[Any]):
    base = serializers.IntegerField(help_text="Sans recherche ni filtre")
    total = serializers.IntegerField(help_text="Après recherche, filtres et lettre")
    page = serializers.IntegerField()
    par_page = serializers.IntegerField()
    joueurs = LigneJoueurSerializer(many=True)
    lettres = serializers.ListField(child=serializers.CharField())
    filtres = FiltresJoueursSerializer()

    def to_representation(self, instance: Annuaire) -> dict[str, Any]:
        return {
            "base": instance.base,
            "total": instance.total,
            "page": instance.page,
            "par_page": instance.par_page,
            "joueurs": LigneJoueurSerializer(instance.joueurs, many=True).data,
            "lettres": instance.lettres,
            "filtres": FiltresJoueursSerializer(instance).data,
        }


class ErreurFicheSerializer(serializers.Serializer[dict[str, str]]):
    detail = serializers.CharField()
