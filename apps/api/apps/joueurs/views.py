from django.http import HttpRequest, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.inscriptions.joues import page_joueur
from apps.joueurs.lecture import affichables, annuaire, lire_fiche
from apps.joueurs.serializers import (
    AnnuaireJoueursSerializer,
    ErreurFicheSerializer,
    FicheJoueurSerializer,
    TournoisJouesSerializer,
)
from apps.noyau.traduction import PARAMETRE_LANGUE, lire_langue
from apps.selections.lecture import instantane


class ListeJoueursView(APIView):
    """Une page de l'annuaire, ses lettres et les choix des filtres."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lister_joueurs",
        parameters=[
            OpenApiParameter("q", str, description="Parties du pseudo, du prénom ou du nom, sans accents ni casse"),
            OpenApiParameter("jeu", str, description="Adresse d'un jeu actif ; ignorée si elle est inconnue"),
            OpenApiParameter("departement", str, description="Ignoré s'il est inconnu"),
            OpenApiParameter("team", str, description="Adresse d'une team proposée ; ignorée sinon"),
            OpenApiParameter("lettre", str, description="Initiale de A à Z, ou # ; ignorée sinon"),
            OpenApiParameter("tri", str, description="tournois, sinon pseudo"),
            OpenApiParameter("sens", str, description="desc, sinon croissant"),
            OpenApiParameter("page", str, description="Ramenée dans les bornes"),
        ],
        responses={200: AnnuaireJoueursSerializer},
    )
    def get(self, request: Request) -> Response:
        noms = ("q", "jeu", "departement", "team", "lettre", "tri", "sens", "page")
        criteres = {nom: request.query_params.get(nom, "") for nom in noms}
        with instantane():
            return Response(AnnuaireJoueursSerializer(annuaire(**criteres)).data)


class FicheJoueurView(APIView):
    """Tout le profil d'un joueur en un appel."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_joueur",
        parameters=[PARAMETRE_LANGUE],
        responses={200: FicheJoueurSerializer, 404: ErreurFicheSerializer},
    )
    def get(self, request: Request, slug: str) -> Response:
        langue = lire_langue(request)
        with instantane():
            fiche = lire_fiche(slug)
            if fiche is None:
                return Response({"detail": "introuvable"}, status=404)
            return Response(FicheJoueurSerializer(fiche, context={"langue": langue}).data)


class TournoisJoueurView(APIView):
    """Les tournois joués d'un joueur, les plus récents d'abord."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lister_tournois_joueur",
        parameters=[OpenApiParameter("page", str, description="Ramenée dans les bornes"), PARAMETRE_LANGUE],
        responses={200: TournoisJouesSerializer, 404: ErreurFicheSerializer},
    )
    def get(self, request: Request, slug: str) -> Response:
        langue = lire_langue(request)
        with instantane():
            joueur = affichables().filter(slug=slug).first()
            if joueur is None:
                return Response({"detail": "introuvable"}, status=404)
            page = page_joueur(joueur, request.query_params.get("page", ""))
            return Response(TournoisJouesSerializer(page, context={"langue": langue}).data)


# Routes d'état, lues par le proxy du site avant le rendu : vues Django simples, sans négociation ni corps
@csrf_exempt
@require_safe
def etat_joueurs(request: HttpRequest) -> HttpResponse:
    # La lecture ne décide de rien, un annuaire vide est présent : une base en panne doit donner une erreur, donc un 503
    affichables().exists()
    return HttpResponse(status=204)


@csrf_exempt
@require_safe
def etat_joueur(request: HttpRequest, slug: str) -> HttpResponse:
    return HttpResponse(status=204 if affichables().filter(slug=slug).exists() else 404)
