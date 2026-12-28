from django.http import HttpRequest, HttpResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.inscriptions.serializers import ParticipantsTournoiSerializer
from apps.joueurs.serializers import ErreurFicheSerializer
from apps.noyau.traduction import PARAMETRE_LANGUE, lire_langue
from apps.selections.lecture import instantane
from apps.tournois.annuaire import annuaire
from apps.tournois.calendrier import calendrier
from apps.tournois.fiche import lire_fiche, lire_participants
from apps.tournois.lecture import publies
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
