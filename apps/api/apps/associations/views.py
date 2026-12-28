from django.http import HttpRequest, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.associations.lecture import lire_annuaire, lire_fiche, publiees
from apps.associations.serializers import AnnuaireAssociationsSerializer, FicheAssociationSerializer
from apps.joueurs.serializers import ErreurFicheSerializer
from apps.noyau.traduction import PARAMETRE_LANGUE, lire_langue
from apps.selections.lecture import instantane


class ListeAssociationsView(APIView):
    """Une page de l'annuaire et les choix des filtres."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lister_associations",
        parameters=[
            OpenApiParameter("q", str, description="Parties du nom ou du sigle, sans accents ni casse"),
            OpenApiParameter("departement", str, description="Ignoré s'il est inconnu"),
            OpenApiParameter("ville", str, description="Une des villes proposées ; ignorée sinon"),
            OpenApiParameter("jeu", str, description="Jeu actif d'une de ses teams ; ignoré s'il est inconnu"),
            OpenApiParameter("page", str, description="Ramenée dans les bornes"),
        ],
        responses={200: AnnuaireAssociationsSerializer},
    )
    def get(self, request: Request) -> Response:
        noms = ("q", "departement", "ville", "jeu", "page")
        criteres = {nom: request.query_params.get(nom, "") for nom in noms}
        with instantane():
            return Response(AnnuaireAssociationsSerializer(lire_annuaire(**criteres)).data)


class FicheAssociationView(APIView):
    """Toute la page d'une association en un appel."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_association",
        parameters=[PARAMETRE_LANGUE],
        responses={200: FicheAssociationSerializer, 404: ErreurFicheSerializer},
    )
    def get(self, request: Request, slug: str) -> Response:
        langue = lire_langue(request)
        with instantane():
            fiche = lire_fiche(slug)
            if fiche is None:
                return Response({"detail": "introuvable"}, status=404)
            return Response(FicheAssociationSerializer(fiche, context={"langue": langue}).data)


# Routes d'état, lues par le proxy du site avant le rendu : vues Django simples, sans négociation ni corps
@csrf_exempt
@require_safe
def etat_associations(request: HttpRequest) -> HttpResponse:
    # La lecture ne décide de rien, un annuaire vide est présent : une base en panne doit donner une erreur, donc un 503
    publiees().exists()
    return HttpResponse(status=204)


@csrf_exempt
@require_safe
def etat_association(request: HttpRequest, slug: str) -> HttpResponse:
    return HttpResponse(status=204 if publiees().filter(slug=slug).exists() else 404)
