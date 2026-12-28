from django.http import HttpRequest, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.inscriptions.joues import page_team
from apps.joueurs.serializers import ErreurFicheSerializer, TournoisJouesSerializer
from apps.noyau.traduction import PARAMETRE_LANGUE, lire_langue
from apps.selections.lecture import instantane
from apps.teams.lecture import annuaire, lire_fiche
from apps.teams.models import Team
from apps.teams.serializers import AnnuaireTeamsSerializer, FicheTeamSerializer


class ListeTeamsView(APIView):
    """Une page de l'annuaire et les choix des filtres."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lister_teams",
        parameters=[
            OpenApiParameter("q", str, description="Parties du nom ou du tag, sans accents ni casse"),
            OpenApiParameter("jeu", str, description="Adresse d'un jeu actif ; ignorée si elle est inconnue"),
            OpenApiParameter("ville", str, description="Une des villes proposées ; ignorée sinon"),
            OpenApiParameter("departement", str, description="Ignoré s'il est inconnu"),
            OpenApiParameter("club", str, description="affilie ou non-affilie ; ignoré sinon"),
            OpenApiParameter("tri", str, description="anciennete ou tournois, sinon nom"),
            OpenApiParameter("sens", str, description="desc, sinon croissant"),
            OpenApiParameter("page", str, description="Ramenée dans les bornes"),
        ],
        responses={200: AnnuaireTeamsSerializer},
    )
    def get(self, request: Request) -> Response:
        noms = ("q", "jeu", "ville", "departement", "club", "tri", "sens", "page")
        criteres = {nom: request.query_params.get(nom, "") for nom in noms}
        with instantane():
            return Response(AnnuaireTeamsSerializer(annuaire(**criteres)).data)


class FicheTeamView(APIView):
    """Toute la page d'une team en un appel."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_team",
        parameters=[PARAMETRE_LANGUE],
        responses={200: FicheTeamSerializer, 404: ErreurFicheSerializer},
    )
    def get(self, request: Request, slug: str) -> Response:
        langue = lire_langue(request)
        with instantane():
            fiche = lire_fiche(slug)
            if fiche is None:
                return Response({"detail": "introuvable"}, status=404)
            return Response(FicheTeamSerializer(fiche, context={"langue": langue}).data)


class TournoisTeamView(APIView):
    """Les tournois joués d'une team, les plus récents d'abord."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lister_tournois_team",
        parameters=[OpenApiParameter("page", str, description="Ramenée dans les bornes"), PARAMETRE_LANGUE],
        responses={200: TournoisJouesSerializer, 404: ErreurFicheSerializer},
    )
    def get(self, request: Request, slug: str) -> Response:
        langue = lire_langue(request)
        with instantane():
            team = Team.objects.filter(slug=slug).first()
            if team is None:
                return Response({"detail": "introuvable"}, status=404)
            page = page_team(team, request.query_params.get("page", ""))
            return Response(TournoisJouesSerializer(page, context={"langue": langue}).data)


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
