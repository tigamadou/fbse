from django.http import HttpRequest, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.jeux.lecture import lire_fiche, lister, pages
from apps.jeux.models import Jeu
from apps.jeux.serializers import ErreurJeuSerializer, FicheJeuSerializer, ListeJeuxSerializer
from apps.noyau.traduction import PARAMETRE_LANGUE, lire_langue
from apps.selections.lecture import instantane


class ListeJeuxView(APIView):
    """Les jeux actifs, dans l'ordre choisi."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(operation_id="lister_jeux", parameters=[PARAMETRE_LANGUE], responses={200: ListeJeuxSerializer})
    def get(self, request: Request) -> Response:
        langue = lire_langue(request)
        with instantane():
            return Response(ListeJeuxSerializer({"jeux": lister()}, context={"langue": langue}).data)


class FicheJeuView(APIView):
    """Toute la page d'un jeu en un appel, qu'il soit actif ou non."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_jeu",
        parameters=[PARAMETRE_LANGUE],
        responses={200: FicheJeuSerializer, 404: ErreurJeuSerializer},
    )
    def get(self, request: Request, slug: str) -> Response:
        langue = lire_langue(request)
        with instantane():
            fiche = lire_fiche(slug)
            if fiche is None:
                return Response({"detail": "introuvable"}, status=404)
            return Response(FicheJeuSerializer(fiche, context={"langue": langue}).data)


# Routes d'état, lues par le proxy du site avant le rendu : vues Django simples, sans négociation ni corps
@csrf_exempt
@require_safe
def etat_jeux(request: HttpRequest) -> HttpResponse:
    # La lecture ne décide de rien, une liste vide est présente : une base en panne doit donner une erreur, donc un 503
    Jeu.objects.filter(actif=True).exists()
    return HttpResponse(status=204)


@csrf_exempt
@require_safe
def etat_jeu(request: HttpRequest, slug: str) -> HttpResponse:
    return HttpResponse(status=204 if pages().filter(slug=slug).exists() else 404)
