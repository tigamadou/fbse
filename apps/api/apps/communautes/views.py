from django.http import HttpRequest, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.communautes.lecture import annuaire, lire_fiche, publiees
from apps.communautes.serializers import AnnuaireCommunautesSerializer, FicheCommunauteSerializer
from apps.joueurs.serializers import ErreurFicheSerializer
from apps.noyau.traduction import PARAMETRE_LANGUE, lire_langue
from apps.selections.lecture import instantane


class ListeCommunautesView(APIView):
    """Une page de l'annuaire, ses totaux et les choix des filtres."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lister_communautes",
        parameters=[
            OpenApiParameter("q", str, description="Parties du nom ou du sigle, sans accents ni casse"),
            OpenApiParameter("jeu", str, description="Adresse d'un jeu actif ; ignorée si elle est inconnue"),
            OpenApiParameter("ville", str, description="Une des villes proposées ; ignorée sinon"),
            OpenApiParameter("departement", str, description="Ignoré s'il est inconnu"),
            OpenApiParameter("type", str, description="joueurs, feminine ou scolaire ; ignoré sinon"),
            OpenApiParameter("tri", str, description="nom, sinon membres"),
            OpenApiParameter("page", str, description="Ramenée dans les bornes"),
        ],
        responses={200: AnnuaireCommunautesSerializer},
    )
    def get(self, request: Request) -> Response:
        noms = ("q", "jeu", "ville", "departement", "type", "tri", "page")
        criteres = {nom: request.query_params.get(nom, "") for nom in noms}
        # « type » est un mot du langage
        type_ = criteres.pop("type")
        with instantane():
            return Response(AnnuaireCommunautesSerializer(annuaire(type_=type_, **criteres)).data)


class FicheCommunauteView(APIView):
    """Toute la page d'une communauté en un appel."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_communaute",
        parameters=[PARAMETRE_LANGUE],
        responses={200: FicheCommunauteSerializer, 404: ErreurFicheSerializer},
    )
    def get(self, request: Request, slug: str) -> Response:
        langue = lire_langue(request)
        with instantane():
            fiche = lire_fiche(slug)
            if fiche is None:
                return Response({"detail": "introuvable"}, status=404)
            return Response(FicheCommunauteSerializer(fiche, context={"langue": langue}).data)


# Routes d'état, lues par le proxy du site avant le rendu : vues Django simples, sans négociation ni corps
@csrf_exempt
@require_safe
def etat_communautes(request: HttpRequest) -> HttpResponse:
    # La lecture ne décide de rien, un annuaire vide est présent : une base en panne doit donner une erreur, donc un 503
    publiees().exists()
    return HttpResponse(status=204)


@csrf_exempt
@require_safe
def etat_communaute(request: HttpRequest, slug: str) -> HttpResponse:
    return HttpResponse(status=204 if publiees().filter(slug=slug).exists() else 404)
