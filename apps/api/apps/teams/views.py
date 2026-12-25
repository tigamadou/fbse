from django.http import HttpRequest, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.joueurs.serializers import ErreurFicheSerializer
from apps.selections.lecture import instantane
from apps.teams.lecture import lire_fiche
from apps.teams.models import Team
from apps.teams.serializers import FicheTeamSerializer


class FicheTeamView(APIView):
    """Toute la page d'une team en un appel."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(operation_id="lire_team", responses={200: FicheTeamSerializer, 404: ErreurFicheSerializer})
    def get(self, request: Request, slug: str) -> Response:
        with instantane():
            fiche = lire_fiche(slug)
            if fiche is None:
                return Response({"detail": "introuvable"}, status=404)
            return Response(FicheTeamSerializer(fiche).data)


# Routes d'état, lues par le proxy du site avant le rendu : vues Django simples, sans négociation ni corps
@csrf_exempt
@require_safe
def etat_teams(request: HttpRequest) -> HttpResponse:
    # La lecture ne décide de rien, un annuaire vide est présent : une base en panne doit donner une erreur, donc un 503
    Team.objects.exists()
    return HttpResponse(status=204)


@csrf_exempt
@require_safe
def etat_team(request: HttpRequest, slug: str) -> HttpResponse:
    return HttpResponse(status=204 if Team.objects.filter(slug=slug).exists() else 404)
