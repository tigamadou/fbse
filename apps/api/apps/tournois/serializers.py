"""Formes JSON des tournois : annuaire et calendrier (spec 4a, § 11), rattachés d'un lieu ou d'une communauté (3c, § 8).

`context["langue"]` est la langue **demandée**. `lieux` et `communautes` importent ce module : il n'importe jamais
leurs `serializers`.
"""

from collections.abc import Iterable, Sequence
from datetime import date
from typing import Any

from django.utils import timezone
from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from apps.actualites.serializers import LANGUES
from apps.federation.models import Departement
from apps.images.serializers import ImageSerializer
from apps.jeux.serializers import JeuTournoiAnnonceSerializer, JeuTournoiPasseSerializer
from apps.joueurs.serializers import (
    DepartementCiteSerializer,
    JeuCiteSerializer,
    LienFicheSerializer,
    departement_cite,
    image_servie,
)
from apps.noyau.traduction import Langue, traduit
from apps.textes.serializers import FormatField, LangueFichierField
from apps.tournois.annuaire import Annuaire, LigneLue
from apps.tournois.calendrier import CalendrierLu
from apps.tournois.fiche import FicheLue
from apps.tournois.lecture import (
    Rattaches,
    departement_affiche,
    label,
    langue_du_tournoi,
    lieu_affiche,
    statut_public,
)
from apps.tournois.liens import PREFIXE
from apps.tournois.models import Tournoi, TournoiJeu

STATUTS = ["a-venir", "en-cours", "termine", "annule"]
LABELS = ["officiel", "homologue", "communautaire"]


def _un_de(nom: str, valeurs: Iterable[str]) -> type[serializers.CharField]:
    """Énumération décrite en ligne : aucun composant nouveau (voir « accueil/serializers.py »)."""
    champ = type(nom, (serializers.CharField,), {})
    return extend_schema_field({"oneOf": [{"type": "string", "enum": list(valeurs)}]})(champ)


StatutField = _un_de("StatutTournoiField", STATUTS)
LabelField = _un_de("LabelTournoiField", LABELS)
CategorieField = _un_de("CategorieTournoiField", Tournoi.Categorie.values)
ParticipantsField = _un_de("ParticipantsField", TournoiJeu.Participants.values)


class RattachesSerializer(serializers.Serializer[Any]):
    nombre = serializers.IntegerField(help_text="Tournois en cours et terminés")
    a_venir = JeuTournoiAnnonceSerializer(many=True)
    passes = JeuTournoiPasseSerializer(many=True)

    def to_representation(self, instance: Rattaches) -> dict[str, Any]:
        return {
            "nombre": instance.nombre,
            "a_venir": JeuTournoiAnnonceSerializer(instance.a_venir, many=True, context=self.context).data,
            "passes": JeuTournoiPasseSerializer(instance.passes, many=True, context=self.context).data,
        }


class FormatEpreuveSerializer(serializers.Serializer[Any]):
    participants = ParticipantsField()
    titulaires = serializers.IntegerField(allow_null=True, help_text="Vide : des joueurs seuls")


def format_commun(liaisons: Sequence[TournoiJeu]) -> dict[str, Any] | None:
    """Le format partagé par toutes les épreuves ; rien s'il diffère de l'une à l'autre."""
    formats = {(liaison.participants, liaison.titulaires) for liaison in liaisons}
    if len(formats) != 1:
        return None
    participants, titulaires = formats.pop()
    return {"participants": participants, "titulaires": titulaires}


def commun(tournoi: Tournoi, demandee: Langue) -> dict[str, Any]:
    """Ce que la ligne d'annuaire et le calendrier disent d'un tournoi.

    Le lieu et « liaisons__jeu » sont à précharger.
    """
    servie = langue_du_tournoi(tournoi, demandee)
    liaisons = list(tournoi.liaisons.all())
    return {
        "slug": tournoi.slug,
        "nom": traduit(tournoi, "nom", servie),
        "langue": servie,
        "debut": tournoi.debut.isoformat(),
        "fin": tournoi.fin.isoformat(),
        "statut": statut_public(tournoi),
        "jeux": JeuCiteSerializer([liaison.jeu for liaison in liaisons], many=True).data,
        "format": format_commun(liaisons),
        "en_ligne": tournoi.en_ligne,
        "lieu": lieu_affiche(tournoi, servie),
    }


def resume(tournoi: Tournoi, demandee: Langue, aujourdhui: date, inscrits: int) -> dict[str, Any]:
    """Ce que la ligne d'annuaire et la fiche disent d'un tournoi. Le lieu et « liaisons__jeu » sont à précharger."""
    ouverture = tournoi.ouverture_inscriptions
    a_venir = ouverture is not None and ouverture > aujourdhui
    return commun(tournoi, demandee) | {
        "label": label(tournoi),
        "categorie": tournoi.categorie,
        "departement": departement_cite(departement_affiche(tournoi)),
        "inscrits": inscrits,
        "ouverture": ouverture.isoformat() if ouverture is not None and a_venir else None,
    }


class LigneTournoiSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")
    debut = serializers.DateField()
    fin = serializers.DateField()
    statut = StatutField()
    jeux = JeuCiteSerializer(many=True)
    format = FormatEpreuveSerializer(allow_null=True, help_text="Vide : épreuves de formats différents")
    en_ligne = serializers.BooleanField()
    lieu = serializers.CharField()
    # Le contrat nomme ce champ « label », qui masque « Field.label »
    label = LabelField()  # type: ignore[assignment]
    categorie = CategorieField()
    departement = DepartementCiteSerializer(allow_null=True)
    inscrits = serializers.IntegerField()
    places = serializers.IntegerField(allow_null=True, help_text="Vide : sans limite, ou plusieurs jeux")
    ouverture = serializers.DateField(allow_null=True, help_text="Seulement tant qu'elle est à venir")

    def to_representation(self, instance: LigneLue) -> dict[str, Any]:
        tournoi = instance.tournoi
        liaisons = list(tournoi.liaisons.all())
        return resume(tournoi, self.context["langue"], self.context["aujourdhui"], instance.inscrits) | {
            "places": liaisons[0].places if len(liaisons) == 1 else None,
        }


def _departements() -> list[dict[str, str] | None]:
    """Les douze ; « en ligne » est un choix que les pages ajoutent."""
    return [departement_cite(cle) for cle in Departement.values]


class TournoiLieuFiltreSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()


class TournoiCommunauteFiltreSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()


class FiltresTournoisSerializer(serializers.Serializer[Any]):
    jeux = JeuCiteSerializer(many=True)
    departements = DepartementCiteSerializer(many=True)
    lieu = TournoiLieuFiltreSerializer(allow_null=True, help_text="Le lieu dont le filtre est appliqué")
    communaute = TournoiCommunauteFiltreSerializer(
        allow_null=True, help_text="La communauté dont le filtre est appliqué"
    )

    def to_representation(self, instance: Annuaire) -> dict[str, Any]:
        lieu, communaute = instance.lieu, instance.communaute
        return {
            "jeux": JeuCiteSerializer(instance.jeux, many=True).data,
            "departements": _departements(),
            "lieu": None if lieu is None else TournoiLieuFiltreSerializer(lieu).data,
            "communaute": None if communaute is None else TournoiCommunauteFiltreSerializer(communaute).data,
        }


class AnnuaireTournoisSerializer(serializers.Serializer[Any]):
    base = serializers.IntegerField(help_text="Publiés hors annulés, sans recherche ni filtre")
    total = serializers.IntegerField(help_text="Après recherche et filtres")
    page = serializers.IntegerField()
    par_page = serializers.IntegerField()
    tournois = LigneTournoiSerializer(many=True)
    filtres = FiltresTournoisSerializer()

    def to_representation(self, instance: Annuaire) -> dict[str, Any]:
        return {
            "base": instance.base,
            "total": instance.total,
            "page": instance.page,
            "par_page": instance.par_page,
            "tournois": LigneTournoiSerializer(instance.tournois, many=True, context=self.context).data,
            "filtres": FiltresTournoisSerializer(instance).data,
        }


class TournoiCalendrierSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")
    debut = serializers.DateField()
    fin = serializers.DateField()
    statut = StatutField()
    jeux = JeuCiteSerializer(many=True)
    format = FormatEpreuveSerializer(allow_null=True, help_text="Vide : épreuves de formats différents")
    en_ligne = serializers.BooleanField()
    lieu = serializers.CharField()

    def to_representation(self, instance: Tournoi) -> dict[str, Any]:
        return commun(instance, self.context["langue"])


class JourCalendrierSerializer(serializers.Serializer[Any]):
    jour = serializers.DateField()
    tournois = serializers.ListField(child=serializers.CharField(), help_text="Adresses des tournois de ce jour")


class FiltresCalendrierSerializer(serializers.Serializer[Any]):
    jeux = JeuCiteSerializer(many=True)
    departements = DepartementCiteSerializer(many=True)

    def to_representation(self, instance: CalendrierLu) -> dict[str, Any]:
        return {"jeux": JeuCiteSerializer(instance.jeux, many=True).data, "departements": _departements()}


class CalendrierSerializer(serializers.Serializer[Any]):
    mois = serializers.CharField(help_text="AAAA-MM")
    precedent = serializers.CharField(allow_null=True, help_text="AAAA-MM ; vide : rien avant")
    suivant = serializers.CharField(allow_null=True, help_text="AAAA-MM ; vide : rien après")
    aujourdhui = serializers.DateField(help_text="À l'heure du Bénin")
    jours = JourCalendrierSerializer(many=True, help_text="Du lundi au dimanche, semaines entières")
    tournois = serializers.DictField(child=TournoiCalendrierSerializer())
    filtres = FiltresCalendrierSerializer()

    def to_representation(self, instance: CalendrierLu) -> dict[str, Any]:
        return {
            "mois": instance.mois,
            "precedent": instance.precedent,
            "suivant": instance.suivant,
            "aujourdhui": instance.aujourdhui.isoformat(),
            "jours": [{"jour": jour.isoformat(), "tournois": slugs} for jour, slugs in instance.jours],
            "tournois": {
                slug: TournoiCalendrierSerializer(tournoi, context=self.context).data
                for slug, tournoi in instance.tournois.items()
            },
            "filtres": FiltresCalendrierSerializer(instance).data,
        }


class EpreuveTournoiSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    code = serializers.CharField()
    participants = ParticipantsField()
    titulaires = serializers.IntegerField(allow_null=True, help_text="Vide : des joueurs seuls")
    places = serializers.IntegerField(allow_null=True, help_text="Vide : sans limite")
    inscrits = serializers.IntegerField()


class OrganisateurSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField(help_text="Vide avec le nom : communauté non publiée")
    nom = serializers.CharField()


class LieuDAccueilSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    ville = serializers.CharField()
    adresse = serializers.CharField()
    latitude = serializers.FloatField(allow_null=True)
    longitude = serializers.FloatField(allow_null=True)


class EtapeTournoiSerializer(serializers.Serializer[Any]):
    titre = serializers.CharField()
    phrase = serializers.CharField()
    horaire = serializers.CharField()


class DocumentReglementSerializer(serializers.Serializer[Any]):
    format = FormatField()
    taille = serializers.IntegerField(help_text="En octets")
    langue_fichier = LangueFichierField()
    adresse = serializers.CharField(help_text="Téléchargement du fichier")


class ReglementTournoiSerializer(serializers.Serializer[Any]):
    points = serializers.ListField(child=serializers.CharField())
    document = DocumentReglementSerializer(allow_null=True)


def _organisateur(tournoi: Tournoi) -> dict[str, str] | None:
    """Rien : la FBSE. Une communauté non publiée ne se nomme pas, sans être attribuée à la FBSE pour autant."""
    communaute = tournoi.communaute
    if communaute is None:
        return None
    if not communaute.publiee:
        return {"slug": "", "nom": ""}
    return {"slug": communaute.slug, "nom": communaute.nom}


def _lieu_d_accueil(tournoi: Tournoi) -> dict[str, Any] | None:
    lieu = tournoi.lieu_accueil
    if lieu is None or not lieu.publie:
        return None
    champs = ("slug", "nom", "ville", "adresse", "latitude", "longitude")
    return {champ: getattr(lieu, champ) for champ in champs}


def _reglement(tournoi: Tournoi, servie: Langue) -> dict[str, Any]:
    document = tournoi.reglement
    return {
        "points": [point[servie] for point in tournoi.points_reglement],
        "document": None
        if document is None or not document.publie
        else {
            "format": document.format,
            "taille": document.taille,
            "langue_fichier": document.langue_fichier,
            "adresse": document.adresse,
        },
    }


class FicheTournoiSerializer(serializers.Serializer[Any]):
    slug = serializers.CharField()
    nom = serializers.CharField()
    langue = serializers.ChoiceField(choices=LANGUES, help_text="Langue réellement servie")
    debut = serializers.DateField()
    fin = serializers.DateField()
    statut = StatutField()
    en_ligne = serializers.BooleanField()
    lieu = serializers.CharField()
    # Le contrat nomme ce champ « label », qui masque « Field.label »
    label = LabelField()  # type: ignore[assignment]
    categorie = CategorieField()
    departement = DepartementCiteSerializer(allow_null=True)
    inscrits = serializers.IntegerField()
    ouverture = serializers.DateField(allow_null=True, help_text="Seulement tant qu'elle est à venir")
    heure = serializers.CharField(allow_null=True, help_text="HH:MM, heure du Bénin")
    jeux = EpreuveTournoiSerializer(many=True)
    image = ImageSerializer(allow_null=True)
    organisateur = OrganisateurSerializer(allow_null=True, help_text="Vide : la FBSE")
    lieu_accueil = LieuDAccueilSerializer(allow_null=True, help_text="Vide aussi si le lieu n'est pas publié")
    presentation = serializers.CharField()
    deroule = EtapeTournoiSerializer(many=True)
    reglement = ReglementTournoiSerializer()
    accueil = serializers.CharField()
    materiel = serializers.CharField()
    spectateurs = serializers.CharField()
    age_minimum = serializers.IntegerField()
    participation = serializers.IntegerField(help_text="Francs CFA ; 0 : gratuite")
    cloture = serializers.DateTimeField(allow_null=True, help_text="À l'heure du Bénin")
    annulation = serializers.CharField()
    lien = LienFicheSerializer()

    def to_representation(self, instance: FicheLue) -> dict[str, Any]:
        tournoi = instance.tournoi
        servie = langue_du_tournoi(tournoi, self.context["langue"])
        inscrits = sum(instance.inscrits.values())
        cloture = tournoi.cloture_inscriptions
        textes = ("presentation", "accueil", "materiel", "spectateurs", "annulation")
        fiche = resume(tournoi, self.context["langue"], self.context["aujourdhui"], inscrits)
        # Le format est celui de chaque épreuve
        del fiche["format"]
        return fiche | {
            "heure": None if tournoi.heure is None else tournoi.heure.strftime("%H:%M"),
            "jeux": [
                JeuCiteSerializer(liaison.jeu).data
                | {
                    "participants": liaison.participants,
                    "titulaires": liaison.titulaires,
                    "places": liaison.places,
                    "inscrits": instance.inscrits[liaison.pk],
                }
                for liaison in tournoi.liaisons.all()
            ],
            "image": image_servie(tournoi.image),
            "organisateur": _organisateur(tournoi),
            "lieu_accueil": _lieu_d_accueil(tournoi),
            "deroule": [
                {champ: traduit(etape, champ, servie) for champ in ("titre", "phrase", "horaire")}
                for etape in tournoi.etapes.all()
            ],
            "reglement": _reglement(tournoi, servie),
            **{champ: traduit(tournoi, champ, servie) for champ in textes},
            "age_minimum": tournoi.age_minimum,
            "participation": tournoi.participation,
            "cloture": None if cloture is None else timezone.localtime(cloture).isoformat(),
            "lien": {"prefixe": PREFIXE, "code": instance.code_court},
        }
