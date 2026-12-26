"""Formes JSON des jeux (spec 3a, § 14). `context["langue"]` est la langue **demandée**.

Les composants sont préfixés « Jeu » : aucun ne se confond avec celui d'une autre app.
"""

from collections.abc import Mapping
from typing import Any

from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from apps.actualites.serializers import LANGUES
from apps.images.models import Image
from apps.images.serializers import ImageSerializer
from apps.jeux.lecture import Carte, Fiche
from apps.jeux.liens import PREFIXE
from apps.jeux.models import AGES_PEGI
from apps.noyau.traduction import langue_servie, traduit
from apps.teams.models import Team
from apps.textes.models import Document
from apps.textes.serializers import FormatField, LangueFichierField
from apps.tournois.models import Tournoi

STATUTS_PUBLICS = ["en-cours", "a-venir"]

# Énumération décrite en ligne : sous « oneOf », drf-spectacular n'en tire aucun composant nommé
PegiField = extend_schema_field({"nullable": True, "oneOf": [{"type": "integer", "enum": list(AGES_PEGI)}]})(
    type("PegiField", (serializers.IntegerField,), {})
)


def _image(image: Image | None) -> Mapping[str, Any] | None:
    return None if image is None else ImageSerializer(image).data


class JeuResumeSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField(help_text="Nom complet, sinon nom")
    code = serializers.CharField()
    editeur = serializers.CharField()
    genre = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")
    format = serializers.CharField()
    plateformes = serializers.ListField(child=serializers.CharField())
    logo = ImageSerializer(allow_null=True)
    tournois = serializers.IntegerField(help_text="Tournois en cours et terminés")
    joueurs = serializers.IntegerField(help_text="Joueurs qui ont ce jeu dans leur liste")

    def to_representation(self, instance: Carte) -> dict[str, Any]:
        jeu = instance.jeu
        servie = langue_servie(jeu, ["genre"], self.context["langue"])
        return {
            "slug": jeu.slug,
            "nom": jeu.nom_affiche,
            "code": jeu.code,
            "editeur": jeu.editeur,
            "genre": traduit(jeu, "genre", servie),
            "langue": servie,
            "format": jeu.format,
            "plateformes": jeu.plateformes,
            "logo": _image(jeu.logo),
            "tournois": instance.tournois,
            "joueurs": instance.joueurs,
        }


class ListeJeuxSerializer(serializers.Serializer[Any]):
    jeux = JeuResumeSerializer(many=True)


class JeuReglementSerializer(serializers.Serializer[Any]):
    format = FormatField()
    taille = serializers.IntegerField(help_text="En octets")
    langue_fichier = LangueFichierField()
    adresse = serializers.CharField(help_text="Téléchargement du fichier")

    def to_representation(self, instance: Document) -> dict[str, Any]:
        return {
            "format": instance.format,
            "taille": instance.taille,
            "langue_fichier": instance.langue_fichier,
            "adresse": instance.adresse,
        }


class JeuLienSerializer(serializers.Serializer[Any]):
    prefixe = serializers.CharField()
    code = serializers.CharField(help_text="Vide : aucun lien")


class JeuChiffresSerializer(serializers.Serializer[Any]):
    tournois = serializers.IntegerField(help_text="En cours et terminés")
    joueurs = serializers.IntegerField()
    teams = serializers.IntegerField()
    communautes = serializers.IntegerField()


class JeuTeamSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    tag = serializers.CharField()
    logo = ImageSerializer(allow_null=True)
    ville = serializers.CharField()
    membres = serializers.IntegerField(help_text="Personnes de l'effectif actuel")

    def to_representation(self, instance: tuple[Team, int]) -> dict[str, Any]:
        team, membres = instance
        return {
            "slug": team.slug,
            "nom": team.nom,
            "tag": team.tag,
            "logo": _image(team.logo),
            "ville": team.ville,
            "membres": membres,
        }


class JeuTournoiPasseSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")
    debut = serializers.DateField()
    fin = serializers.DateField()

    def to_representation(self, instance: Tournoi) -> dict[str, Any]:
        # Même règle que l'accueil : une seule langue par tournoi sur tout le site
        servie = langue_servie(instance, ["nom", "lieu"], self.context["langue"])
        return {
            "slug": instance.slug,
            "nom": traduit(instance, "nom", servie),
            "langue": servie,
            "debut": instance.debut.isoformat(),
            "fin": instance.fin.isoformat(),
        }


class JeuTournoiAnnonceSerializer(JeuTournoiPasseSerializer):
    lieu = serializers.CharField()
    statut = serializers.SerializerMethodField()

    # Un choix par valeur, comme l'accueil : une énumération « statut » de plus renommerait celle de la route de santé
    @extend_schema_field({"oneOf": [{"type": "string", "enum": [valeur]} for valeur in STATUTS_PUBLICS]})
    def get_statut(self, tournoi: Tournoi) -> str:
        return "en-cours" if tournoi.statut == Tournoi.Statut.EN_COURS else "a-venir"

    def to_representation(self, instance: Tournoi) -> dict[str, Any]:
        commun = super().to_representation(instance)
        return commun | {"lieu": traduit(instance, "lieu", commun["langue"]), "statut": self.get_statut(instance)}


class JeuCommunauteSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    membres = serializers.IntegerField()


class FicheJeuSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField(help_text="Nom complet, sinon nom")
    code = serializers.CharField()
    actif = serializers.BooleanField()
    editeur = serializers.CharField()
    genre = serializers.CharField()
    presentation = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue servie du genre et de la présentation")
    format = serializers.CharField()
    plateformes = serializers.ListField(child=serializers.CharField())
    pegi = PegiField(allow_null=True)
    logo = ImageSerializer(allow_null=True)
    banniere = ImageSerializer(allow_null=True)
    image = ImageSerializer(allow_null=True, help_text="Aperçu de partage")
    reglement = JeuReglementSerializer(allow_null=True)
    lien = JeuLienSerializer()
    chiffres = JeuChiffresSerializer()
    a_venir = JeuTournoiAnnonceSerializer(many=True)
    passes = JeuTournoiPasseSerializer(many=True)
    communautes = JeuCommunauteSerializer(many=True)
    teams = JeuTeamSerializer(many=True)

    def to_representation(self, instance: Fiche) -> dict[str, Any]:
        jeu, reglement = instance.jeu, instance.reglement
        servie = langue_servie(jeu, ["genre", "presentation"], self.context["langue"])
        return {
            "slug": jeu.slug,
            "nom": jeu.nom_affiche,
            "code": jeu.code,
            "actif": jeu.actif,
            "editeur": jeu.editeur,
            "genre": traduit(jeu, "genre", servie),
            "presentation": traduit(jeu, "presentation", servie),
            "langue": servie,
            "format": jeu.format,
            "plateformes": jeu.plateformes,
            "pegi": jeu.pegi,
            "logo": _image(jeu.logo),
            "banniere": _image(jeu.banniere),
            "image": _image(jeu.image),
            "reglement": None if reglement is None else JeuReglementSerializer(reglement).data,
            "lien": {"prefixe": PREFIXE, "code": instance.code_court},
            "chiffres": {
                "tournois": instance.tournois,
                "joueurs": instance.joueurs,
                "teams": instance.total_teams,
                "communautes": instance.total_communautes,
            },
            "a_venir": JeuTournoiAnnonceSerializer(instance.a_venir, many=True, context=self.context).data,
            "passes": JeuTournoiPasseSerializer(instance.passes, many=True, context=self.context).data,
            "communautes": JeuCommunauteSerializer(instance.communautes, many=True).data,
            "teams": JeuTeamSerializer(instance.teams, many=True).data,
        }


class ErreurJeuSerializer(serializers.Serializer[dict[str, str]]):
    detail = serializers.CharField()
