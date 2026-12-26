"""Formes JSON des sélections (spec 2b, § 16).

`context["langue"]` est la langue **demandée** : la langue servie se calcule contenu par contenu. `context["regle"]` est
la `RegleMineurs` de la requête : photo, rang, capitanat, nombre de sélections, nom et pseudo d'un résultat ne se lisent
que par elle. Les sélections viennent de `lecture.publiees()`.
"""

from collections.abc import Mapping
from typing import Any

from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from apps.images.models import Image
from apps.images.serializers import ImageSerializer
from apps.noyau.traduction import langue_servie, traduit
from apps.selections.lecture import code_courant, echeances_de, prochaine
from apps.selections.liens import PREFIXE
from apps.selections.models import Echeance, Effectif, Resultat, Selection, Staff

LANGUES = ["fr", "en"]
TOUT_LE_MOIS = "%Y-%m"


# Énumérations décrites en ligne : « categorie », « statut » ou « type » existent aussi dans d'autres apps.
# Sous « oneOf », drf-spectacular n'en fait pas des composants nommés d'après le champ, qui se heurteraient.
def _enumeration(nom: str, valeurs: list[str]) -> type[serializers.CharField]:
    champ = type(nom, (serializers.CharField,), {})
    return extend_schema_field({"oneOf": [{"type": "string", "enum": valeurs}]})(champ)


CategorieField = _enumeration("CategorieSelectionField", list(Selection.Categorie.values))
StatutField = _enumeration("StatutSelectionField", list(Effectif.Statut.values))
TypeField = _enumeration("TypeEcheanceField", list(Echeance.Type.values))
PrecisionField = _enumeration("PrecisionEcheanceField", list(Echeance.Precision.values))


def _image(image: Image | None) -> Mapping[str, Any] | None:
    return None if image is None else ImageSerializer(image).data


class JeuSelectionSerializer(serializers.Serializer[Any]):
    nom = serializers.CharField()
    code = serializers.CharField()


class SelectionConcerneeSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    jeu = serializers.CharField()
    categorie = CategorieField()

    def to_representation(self, instance: Selection) -> dict[str, Any]:
        return {"slug": instance.slug, "jeu": instance.jeu.nom, "categorie": instance.categorie}


class EcheanceSerializer(serializers.Serializer[Any]):
    nom = serializers.CharField()
    lieu = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")
    debut = serializers.CharField(help_text="AAAA-MM-JJ, ou AAAA-MM au mois près")
    precision = PrecisionField()
    type = TypeField()
    selections = SelectionConcerneeSerializer(many=True)

    def to_representation(self, instance: Echeance) -> dict[str, Any]:
        servie = langue_servie(instance, ["nom", "lieu"], self.context["langue"])
        au_mois = instance.precision == Echeance.Precision.MOIS
        return {
            "nom": traduit(instance, "nom", servie),
            "lieu": traduit(instance, "lieu", servie),
            "langue": servie,
            "debut": instance.debut.strftime(TOUT_LE_MOIS) if au_mois else instance.debut.isoformat(),
            "precision": instance.precision,
            "type": instance.type,
            "selections": SelectionConcerneeSerializer(instance.selections.all(), many=True).data,
        }


class ResultatSerializer(serializers.Serializer[Any]):
    rang = serializers.IntegerField()
    competition = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")
    mois = serializers.CharField(help_text="AAAA-MM")
    jeu = serializers.CharField()
    categorie = CategorieField()
    joueur = serializers.CharField(allow_null=True)

    def to_representation(self, instance: Resultat) -> dict[str, Any]:
        servie = langue_servie(instance, ["competition"], self.context["langue"])
        return {
            "rang": instance.rang,
            "competition": traduit(instance, "competition", servie),
            "langue": servie,
            "mois": instance.mois.strftime(TOUT_LE_MOIS),
            "jeu": instance.selection.jeu.nom,
            "categorie": instance.selection.categorie,
            "joueur": self.context["regle"].joueur_du_resultat(instance),
        }


class SelectionResumeSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    jeu = JeuSelectionSerializer()
    categorie = CategorieField()
    saison = serializers.CharField()
    joueurs = serializers.IntegerField(help_text="Taille de l'effectif")
    image = ImageSerializer(allow_null=True)
    prochaine = EcheanceSerializer(allow_null=True)

    def to_representation(self, instance: Selection) -> dict[str, Any]:
        echeance = prochaine(instance)
        return {
            "slug": instance.slug,
            "jeu": {"nom": instance.jeu.nom, "code": instance.jeu.code},
            "categorie": instance.categorie,
            "saison": instance.saison,
            "joueurs": len(instance.effectif.all()),
            "image": _image(self.context["regle"].photo(instance)),
            "prochaine": None if echeance is None else EcheanceSerializer(echeance, context=self.context).data,
        }


class LigneSelectionSerializer(serializers.Serializer[Any]):
    pseudo = serializers.CharField()
    nom = serializers.CharField(allow_null=True)
    statut = StatutField()
    capitaine = serializers.BooleanField()
    selections = serializers.IntegerField(allow_null=True)
    rang = serializers.IntegerField(allow_null=True)
    image = ImageSerializer(allow_null=True)
    joueur = serializers.CharField(allow_null=True, help_text="Adresse du profil")

    def to_representation(self, instance: Effectif) -> dict[str, Any]:
        liables = self.context["profils_liables"]
        ligne = self.context["regle"].ligne(instance, effectif_affichable=liables)
        return {
            "pseudo": ligne.pseudo,
            "nom": ligne.nom,
            "statut": ligne.statut,
            "capitaine": ligne.capitaine,
            "selections": ligne.selections,
            "rang": ligne.rang,
            "image": _image(ligne.image),
            "joueur": instance.joueur.slug if liables else None,
        }


class StaffSelectionSerializer(serializers.Serializer[Any]):
    nom = serializers.CharField()
    role = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")

    def to_representation(self, instance: Staff) -> dict[str, Any]:
        servie = langue_servie(instance, ["role"], self.context["langue"])
        return {"nom": instance.nom, "role": traduit(instance, "role", servie), "langue": servie}


class EtapeSelectionSerializer(serializers.Serializer[Any]):
    titre = serializers.CharField()
    texte = serializers.CharField()


class MethodeSelectionSerializer(serializers.Serializer[Any]):
    accroche = serializers.CharField()
    etapes = EtapeSelectionSerializer(many=True)
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")


class LienSelectionSerializer(serializers.Serializer[Any]):
    prefixe = serializers.CharField()
    code = serializers.CharField()


class SelectionSerializer(SelectionResumeSerializer):
    effectif = LigneSelectionSerializer(many=True)
    staff = StaffSelectionSerializer(many=True)
    echeances = EcheanceSerializer(many=True)
    palmares = ResultatSerializer(many=True)
    methode = MethodeSelectionSerializer(allow_null=True)
    lien = LienSelectionSerializer()

    def to_representation(self, instance: Selection) -> dict[str, Any]:
        methode = None
        if instance.accroche_fr:
            servie = langue_servie(instance, ["accroche", "etapes"], self.context["langue"])
            methode = {
                "accroche": traduit(instance, "accroche", servie),
                "etapes": getattr(instance, f"etapes_{servie}"),
                "langue": servie,
            }
        # Jugé une fois pour toute la sélection
        liables = {"profils_liables": self.context["regle"].profils_liables(instance)}
        resultats = instance.resultats.select_related("selection__jeu", "joueur").order_by("-mois", "rang", "pk")
        return super().to_representation(instance) | {
            "effectif": LigneSelectionSerializer(
                instance.effectif.all(), many=True, context={**self.context, **liables}
            ).data,
            "staff": StaffSelectionSerializer(instance.staff.all(), many=True, context=self.context).data,
            "echeances": EcheanceSerializer(echeances_de(instance), many=True, context=self.context).data,
            "palmares": ResultatSerializer(resultats, many=True, context=self.context).data,
            "methode": methode,
            "lien": {"prefixe": PREFIXE, "code": code_courant(instance)},
        }


class SelectionsSerializer(serializers.Serializer[Any]):
    jeux = JeuSelectionSerializer(many=True)
    selections = SelectionResumeSerializer(many=True)
    palmares = ResultatSerializer(many=True)
    echeances = EcheanceSerializer(many=True)


class ErreurSelectionSerializer(serializers.Serializer[dict[str, str]]):
    detail = serializers.CharField()
