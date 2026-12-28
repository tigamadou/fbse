from django.http import HttpRequest, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.joueurs.serializers import ErreurFicheSerializer
from apps.lieux.lecture import annuaire, lire_fiche, publies
from apps.lieux.serializers import AnnuaireLieuxSerializer, FicheLieuSerializer
from apps.noyau.traduction import PARAMETRE_LANGUE, lire_langue
from apps.selections.lecture import instantane


class ListeLieuxView(APIView):
    """Une page de l'annuaire et les choix des filtres."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lister_lieux",
        parameters=[
            OpenApiParameter("q", str, description="Parties du nom, sans accents ni casse"),
            OpenApiParameter("departement", str, description="Ignoré s'il est inconnu"),
            OpenApiParameter("ville", str, description="Une des villes proposées ; ignorée sinon"),
            OpenApiParameter("capacite", str, description="Au moins 50, 100, 300 ou 1000 places ; ignorée sinon"),
            OpenApiParameter("equipement", str, description="Ignoré s'il est inconnu"),
            OpenApiParameter("tri", str, description="nom, sinon tournois accueillis"),
            OpenApiParameter("page", str, description="Ramenée dans les bornes"),
            PARAMETRE_LANGUE,
        ],
        responses={200: AnnuaireLieuxSerializer},
    )
    def get(self, request: Request) -> Response:
        langue = lire_langue(request)
        noms = ("q", "departement", "ville", "capacite", "equipement", "tri", "page")
        criteres = {nom: request.query_params.get(nom, "") for nom in noms}
        with instantane():
            return Response(AnnuaireLieuxSerializer(annuaire(**criteres), context={"langue": langue}).data)


class FicheLieuView(APIView):
    """Toute la page d'un lieu en un appel, contact du responsable compris s'il a donné son accord."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_lieu",
        parameters=[PARAMETRE_LANGUE],
        responses={200: FicheLieuSerializer, 404: ErreurFicheSerializer},
    )
    def get(self, request: Request, slug: str) -> Response:
        langue = lire_langue(request)
        with instantane():
            fiche = lire_fiche(slug)
            if fiche is None:
                return Response({"detail": "introuvable"}, status=404)
            return Response(FicheLieuSerializer(fiche, context={"langue": langue}).data)


# Routes d'état, lues par le proxy du site avant le rendu : vues Django simples, sans négociation ni corps
@csrf_exempt
@require_safe
def etat_lieux(request: HttpRequest) -> HttpResponse:
    # La lecture ne décide de rien, un annuaire vide est présent : une base en panne doit donner une erreur, donc un 503
    publies().exists()
    return HttpResponse(status=204)


@csrf_exempt
@require_safe
def etat_lieu(request: HttpRequest, slug: str) -> HttpResponse:
    return HttpResponse(status=204 if publies().filter(slug=slug).exists() else 404)
