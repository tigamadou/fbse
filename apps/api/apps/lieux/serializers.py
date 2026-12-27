"""Formes JSON des lieux (spec 3c, § 5). `context["langue"]` est la langue **demandée**.

Le contact du responsable n'a de forme que dans la fiche (§ 11).
"""

from typing import Any

from rest_framework import serializers

from apps.actualites.serializers import LANGUES
from apps.images.serializers import ImageSerializer
from apps.joueurs.serializers import DepartementCiteSerializer, LienFicheSerializer, departement_cite, image_servie
from apps.lieux.lecture import Annuaire, FicheLue, LigneLue
from apps.lieux.liens import PREFIXE
from apps.lieux.models import Lieu, PhotoDeLieu
from apps.noyau.traduction import Langue, langue_servie, traduit
from apps.tournois.serializers import RattachesSerializer

TEXTES = ("detail_postes", "precision_equipements", "connexion", "accessibilite", "horaires")


def _photo(photo: PhotoDeLieu, servie: Langue) -> dict[str, Any]:
    return {"image": image_servie(photo.image), "description": traduit(photo, "description", servie), "langue": servie}


def _commun(lieu: Lieu) -> dict[str, Any]:
    return {
        "slug": lieu.slug,
        "nom": lieu.nom,
        "ville": lieu.ville,
        "departement": departement_cite(lieu.departement),
        "capacite": lieu.capacite,
        "postes": lieu.postes,
    }


def _responsable(lieu: Lieu) -> dict[str, str] | None:
    """Rien sans la date de l'accord, ni sans rien à montrer."""
    contact = {
        "nom": lieu.responsable_nom,
        "telephone": lieu.responsable_telephone,
        "courriel": lieu.responsable_courriel,
    }
    return contact if lieu.accord_le is not None and any(contact.values()) else None


class PhotoDeLieuSerializer(serializers.Serializer[Any]):
    image = ImageSerializer()
    description = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")


class LigneLieuSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    ville = serializers.CharField()
    departement = DepartementCiteSerializer()
    capacite = serializers.IntegerField(allow_null=True)
    postes = serializers.IntegerField(allow_null=True)
    tournois = serializers.IntegerField(help_text="Tournois accueillis, en cours et terminés")
    photo = PhotoDeLieuSerializer(allow_null=True)

    def to_representation(self, instance: LigneLue) -> dict[str, Any]:
        photo = instance.photo
        return _commun(instance.lieu) | {
            "tournois": instance.tournois,
            "photo": None
            if photo is None
            else _photo(photo, langue_servie(photo, ["description"], self.context["langue"])),
        }


class FiltresLieuxSerializer(serializers.Serializer[Any]):
    departements = DepartementCiteSerializer(many=True)
    villes = serializers.ListField(child=serializers.CharField())
    equipements = serializers.ListField(child=serializers.CharField())

    def to_representation(self, instance: Annuaire) -> dict[str, Any]:
        return {
            "departements": [departement_cite(cle) for cle in instance.filtre_departements],
            "villes": instance.filtre_villes,
            "equipements": instance.filtre_equipements,
        }


class AnnuaireLieuxSerializer(serializers.Serializer[Any]):
    base = serializers.IntegerField(help_text="Sans recherche ni filtre")
    total = serializers.IntegerField(help_text="Après recherche et filtres")
    page = serializers.IntegerField()
    par_page = serializers.IntegerField()
    departements = serializers.IntegerField(help_text="Départements couverts, sans filtre")
    lieux = LigneLieuSerializer(many=True)
    filtres = FiltresLieuxSerializer()

    def to_representation(self, instance: Annuaire) -> dict[str, Any]:
        return {
            "base": instance.base,
            "total": instance.total,
            "page": instance.page,
            "par_page": instance.par_page,
            "departements": instance.departements,
            "lieux": LigneLieuSerializer(instance.lieux, many=True, context=self.context).data,
            "filtres": FiltresLieuxSerializer(instance).data,
        }


class ResponsableLieuSerializer(serializers.Serializer[Any]):
    nom = serializers.CharField(help_text="Vide : non communiqué")
    telephone = serializers.CharField(help_text="Vide : non communiqué")
    courriel = serializers.CharField(help_text="Vide : non communiqué")


class FicheLieuSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    ville = serializers.CharField()
    departement = DepartementCiteSerializer()
    capacite = serializers.IntegerField(allow_null=True)
    postes = serializers.IntegerField(allow_null=True)
    adresse = serializers.CharField(help_text="Adresse postale")
    latitude = serializers.FloatField(allow_null=True)
    longitude = serializers.FloatField(allow_null=True)
    homologue = serializers.BooleanField()
    detail_postes = serializers.CharField()
    equipements = serializers.ListField(child=serializers.CharField())
    precision_equipements = serializers.CharField()
    connexion = serializers.CharField()
    accessibilite = serializers.CharField()
    horaires = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue servie de tous les textes")
    photos = PhotoDeLieuSerializer(many=True)
    responsable = ResponsableLieuSerializer(allow_null=True)
    accueille_tournois = serializers.BooleanField()
    tournois = RattachesSerializer()
    lien = LienFicheSerializer()

    def to_representation(self, instance: FicheLue) -> dict[str, Any]:
        lieu, demandee = instance.lieu, self.context["langue"]
        # Une seule langue pour la page : un texte ou une description sans anglais la rend toute en français
        servie = langue_servie(lieu, TEXTES, demandee)
        if any(langue_servie(photo, ["description"], demandee) == "fr" for photo in instance.photos):
            servie = "fr"
        return _commun(lieu) | {
            "adresse": lieu.adresse,
            "latitude": lieu.latitude,
            "longitude": lieu.longitude,
            "homologue": lieu.homologue,
            **{champ: traduit(lieu, champ, servie) for champ in TEXTES},
            "equipements": lieu.equipements,
            "langue": servie,
            "photos": [_photo(photo, servie) for photo in instance.photos],
            "responsable": _responsable(lieu),
            "accueille_tournois": lieu.accueille_tournois,
            "tournois": RattachesSerializer(instance.tournois, context=self.context).data,
            "lien": {"prefixe": PREFIXE, "code": instance.code_court},
        }
