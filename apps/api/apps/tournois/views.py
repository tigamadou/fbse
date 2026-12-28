from collections.abc import Iterable

from django.http import HttpRequest, HttpResponse
from django.http.response import HttpResponseBase
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.negotiation import BaseContentNegotiation
from rest_framework.permissions import AllowAny
from rest_framework.renderers import BaseRenderer
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.inscriptions.nombres import COMPTEES
from apps.inscriptions.serializers import ParticipantsTournoiSerializer
from apps.joueurs.serializers import ErreurFicheSerializer
from apps.noyau.traduction import PARAMETRE_LANGUE, lire_langue
from apps.selections.lecture import instantane
from apps.tournois.agenda import fichier_agenda
from apps.tournois.annuaire import annuaire
from apps.tournois.calendrier import calendrier
from apps.tournois.fiche import lire_fiche, lire_participants
from apps.tournois.lecture import ANNONCES, publies
from apps.tournois.serializers import (
    AnnuaireTournoisSerializer,
    CalendrierSerializer,
    FicheTournoiSerializer,
)


class ListeTournoisView(APIView):
    """Une page de l'annuaire, ses totaux et les choix des filtres."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lister_tournois",
        parameters=[
            OpenApiParameter("q", str, description="Parties du nom ou du lieu, sans accents ni casse"),
            OpenApiParameter("jeu", str, many=True, description="Adresses de jeux actifs ; inconnues ignorées"),
            OpenApiParameter(
                "statut", str, description="a-venir, en-cours, termine ou annule ; sinon en cours et à venir"
            ),
            OpenApiParameter("label", str, description="officiel ou communautaire (homologués compris)"),
            OpenApiParameter("categorie", str, description="Ignorée si elle est inconnue"),
            OpenApiParameter("departement", str, description="Un département ou en-ligne ; ignoré sinon"),
            OpenApiParameter("periode", str, description="30-jours, 3-mois ou saison ; ignorée sinon"),
            OpenApiParameter("lieu", str, description="Adresse d'un lieu publié ; ignorée sinon"),
            OpenApiParameter("communaute", str, description="Adresse d'une communauté publiée ; ignorée sinon"),
            OpenApiParameter("tri", str, description="participants ou nom, sinon la date"),
            OpenApiParameter("sens", str, description="asc ou desc ; sinon celui de la colonne triée"),
            OpenApiParameter("page", str, description="Ramenée dans les bornes"),
            PARAMETRE_LANGUE,
        ],
        responses={200: AnnuaireTournoisSerializer},
    )
    def get(self, request: Request) -> Response:
        langue = lire_langue(request)
        parametres = request.query_params
        noms = ("q", "statut", "label", "categorie", "departement", "periode", "lieu", "communaute", "tri", "sens")
        criteres = {nom: parametres.get(nom, "") for nom in (*noms, "page")}
        aujourdhui = timezone.localdate()
        with instantane():
            lu = annuaire(**criteres, jeux=parametres.getlist("jeu"), aujourdhui=aujourdhui)
            contexte = {"langue": langue, "aujourdhui": aujourdhui}
            return Response(AnnuaireTournoisSerializer(lu, context=contexte).data)


class CalendrierView(APIView):
    """Un mois en semaines entières, ses tournois et les choix des filtres."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_calendrier",
        parameters=[
            OpenApiParameter("mois", str, description="AAAA-MM, de 2000 à 2100 ; sinon le mois en cours au Bénin"),
            OpenApiParameter("jeu", str, many=True, description="Adresses de jeux actifs ; inconnues ignorées"),
            OpenApiParameter("departement", str, description="Un département ou en-ligne ; ignoré sinon"),
            PARAMETRE_LANGUE,
        ],
        responses={200: CalendrierSerializer},
    )
    def get(self, request: Request) -> Response:
        langue = lire_langue(request)
        parametres = request.query_params
        with instantane():
            lu = calendrier(
                mois=parametres.get("mois", ""),
                jeux=parametres.getlist("jeu"),
                departement=parametres.get("departement", ""),
                aujourdhui=timezone.localdate(),
            )
            return Response(CalendrierSerializer(lu, context={"langue": langue}).data)


class FicheTournoiView(APIView):
    """La page d'un tournoi publié ; un brouillon se dit introuvable."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_tournoi",
        parameters=[PARAMETRE_LANGUE],
        responses={200: FicheTournoiSerializer, 404: ErreurFicheSerializer},
    )
    def get(self, request: Request, slug: str) -> Response:
        langue = lire_langue(request)
        with instantane():
            fiche = lire_fiche(slug)
            if fiche is None:
                return Response({"detail": "introuvable"}, status=404)
            contexte = {"langue": langue, "aujourdhui": timezone.localdate()}
            return Response(FicheTournoiSerializer(fiche, context=contexte).data)


class ParticipantsTournoiView(APIView):
    """Une page des participants d'une épreuve."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_participants",
        parameters=[
            OpenApiParameter("jeu", str, description="Adresse d'un jeu du tournoi ; absent ou inconnu : le premier"),
            OpenApiParameter("page", str, description="Ramenée dans les bornes"),
            PARAMETRE_LANGUE,
        ],
        responses={200: ParticipantsTournoiSerializer, 404: ErreurFicheSerializer},
    )
    def get(self, request: Request, slug: str) -> Response:
        # La réponse n'a aucun texte traduit : seule une langue inconnue est refusée
        lire_langue(request)
        parametres = request.query_params
        with instantane():
            lu = lire_participants(slug, parametres.get("jeu", ""), parametres.get("page", ""))
            if lu is None:
                return Response({"detail": "introuvable"}, status=404)
            return Response(ParticipantsTournoiSerializer(lu).data)


class _SansNegociation(BaseContentNegotiation):
    """Un fichier, pas une représentation : ni « Accept » ni « ?format= » ne le refusent. Les erreurs sont en JSON."""

    def select_renderer(
        self, request: Request, renderers: Iterable[BaseRenderer], format_suffix: str | None = None
    ) -> tuple[BaseRenderer, str]:
        moteur = next(iter(renderers))
        return moteur, moteur.media_type


class AgendaTournoiView(APIView):
    """Le fichier d'agenda d'un tournoi à venir ou en cours."""

    authentication_classes = []
    permission_classes = [AllowAny]
    content_negotiation_class = _SansNegociation

    @extend_schema(
        operation_id="lire_agenda_tournoi",
        parameters=[PARAMETRE_LANGUE],
        responses={(200, "text/calendar"): OpenApiTypes.STR, 404: ErreurFicheSerializer},
    )
    def get(self, request: Request, slug: str) -> HttpResponseBase:
        langue = lire_langue(request)
        # Une seule requête, lieu joint : cohérente sans instantané
        annonces = publies().filter(statut__in=ANNONCES).select_related("lieu_accueil")
        tournoi = annonces.filter(slug=slug).first()
        if tournoi is None:
            return Response({"detail": "introuvable"}, status=404)
        reponse = HttpResponse(
            fichier_agenda(tournoi, langue, horodatage=timezone.now()), content_type="text/calendar; charset=utf-8"
        )
        reponse["Content-Disposition"] = f'attachment; filename="{tournoi.slug}.ics"'
        return reponse


# Routes d'état, lues par le proxy du site avant le rendu : vues Django simples, sans négociation ni corps
@csrf_exempt
@require_safe
def etat_tournois(request: HttpRequest) -> HttpResponse:
    # La lecture ne décide de rien, un annuaire vide est présent : une base en panne doit donner une erreur, donc un 503
    publies().exists()
    return HttpResponse(status=204)


@csrf_exempt
@require_safe
def etat_calendrier(request: HttpRequest) -> HttpResponse:
    # Comme pour l'annuaire : un calendrier vide est présent
    publies().exists()
    return HttpResponse(status=204)


@csrf_exempt
@require_safe
def etat_tournoi(request: HttpRequest, slug: str) -> HttpResponse:
    return HttpResponse(status=204 if publies().filter(slug=slug).exists() else 404)


@csrf_exempt
@require_safe
def etat_participants(request: HttpRequest, slug: str) -> HttpResponse:
    """Absent sans inscrit ; un tournoi Jeunes a sa page, qui dit combien le sont."""
    inscrits = publies().filter(slug=slug, liaisons__inscriptions__etat__in=COMPTEES)
    return HttpResponse(status=204 if inscrits.exists() else 404)
