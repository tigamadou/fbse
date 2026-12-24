from typing import Any

from django.http import HttpRequest, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.liens.services import Absent
from apps.noyau.traduction import PARAMETRE_LANGUE, Langue, lire_langue
from apps.selections.lecture import etat_public, instantane, lister
from apps.selections.mineurs import RegleMineurs
from apps.selections.models import Selection
from apps.selections.serializers import ErreurSelectionSerializer, SelectionSerializer, SelectionsSerializer

STATUTS = {Absent.INTROUVABLE: 404, Absent.SUPPRIME: 410}


def _contexte(langue: Langue) -> dict[str, Any]:
    return {"langue": langue, "regle": RegleMineurs.charger()}


class ListeSelectionsView(APIView):
    """Page de la liste : filtres, sélections, palmarès et prochaines compétitions."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lister_selections",
        parameters=[
            PARAMETRE_LANGUE,
            OpenApiParameter("jeu", str, description="Code d'un jeu actif ; ignoré s'il est inconnu"),
            OpenApiParameter("categorie", str, description="Ignorée si elle est inconnue"),
        ],
        responses={200: SelectionsSerializer},
    )
    def get(self, request: Request) -> Response:
        langue = lire_langue(request)
        with instantane():
            page = lister(request.query_params.get("jeu", ""), request.query_params.get("categorie", ""))
            return Response(SelectionsSerializer(page, context=_contexte(langue)).data)


class SelectionView(APIView):
    """Fiche d'une sélection publiée."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_selection",
        parameters=[PARAMETRE_LANGUE],
        responses={200: SelectionSerializer, 404: ErreurSelectionSerializer, 410: ErreurSelectionSerializer},
    )
    def get(self, request: Request, slug: str) -> Response:
        langue = lire_langue(request)
        with instantane():
            selection = etat_public(slug)
            if isinstance(selection, Absent):
                return Response({"detail": selection.value}, status=STATUTS[selection])
            return Response(SelectionSerializer(selection, context=_contexte(langue)).data)


# Routes d'état, lues par le proxy du site avant le rendu : vues Django simples, sans négociation ni corps
@csrf_exempt
@require_safe
def etat_liste(request: HttpRequest) -> HttpResponse:
    # La lecture ne décide de rien, une liste vide est présente : une base en panne doit donner une erreur, donc un 503
    Selection.objects.filter(etat=Selection.Etat.PUBLIEE).exists()
    return HttpResponse(status=204)


@csrf_exempt
@require_safe
def etat_selection(request: HttpRequest, slug: str) -> HttpResponse:
    selection = etat_public(slug)
    return HttpResponse(status=STATUTS[selection] if isinstance(selection, Absent) else 204)
