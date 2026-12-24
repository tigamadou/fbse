from django.http import HttpRequest, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.actualites.lecture import etat_public, lister
from apps.actualites.models import Article
from apps.actualites.serializers import ArticleSerializer, ErreurArticleSerializer, ListeActualitesSerializer
from apps.liens.services import Absent
from apps.noyau.traduction import PARAMETRE_LANGUE, lire_langue

STATUTS = {Absent.INTROUVABLE: 404, Absent.SUPPRIME: 410}


class ListeActualitesView(APIView):
    """Page de la liste : article en vedette, six articles et leur total."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lister_actualites",
        parameters=[
            PARAMETRE_LANGUE,
            OpenApiParameter("categorie", str, description="Ignorée si elle est inconnue"),
            OpenApiParameter("q", str, description="Recherche dans le titre et le chapô, 100 caractères au plus"),
            OpenApiParameter("page", str, description="Ramenée à une page existante"),
        ],
        responses={200: ListeActualitesSerializer},
    )
    def get(self, request: Request) -> Response:
        langue = lire_langue(request)
        parametres = request.query_params
        page = lister(parametres.get("categorie", ""), parametres.get("q", ""), parametres.get("page", ""), langue)
        return Response(ListeActualitesSerializer(page, context={"langue": langue}).data)


class ArticleView(APIView):
    """Article visible, avec son tournoi, les articles liés et son lien court."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_article",
        parameters=[PARAMETRE_LANGUE],
        responses={200: ArticleSerializer, 404: ErreurArticleSerializer, 410: ErreurArticleSerializer},
    )
    def get(self, request: Request, slug: str) -> Response:
        langue = lire_langue(request)
        article = etat_public(slug)
        if isinstance(article, Absent):
            return Response({"detail": article.value}, status=STATUTS[article])
        return Response(ArticleSerializer(article, context={"langue": langue}).data)


# Routes d'état, lues par le proxy du site avant le rendu : vues Django simples, sans négociation ni corps
@csrf_exempt
@require_safe
def etat_liste(request: HttpRequest) -> HttpResponse:
    # La lecture ne décide de rien, une liste vide est présente : une base en panne doit donner une erreur, donc un 503
    Article.objects.visibles().exists()
    return HttpResponse(status=204)


@csrf_exempt
@require_safe
def etat_article(request: HttpRequest, slug: str) -> HttpResponse:
    article = etat_public(slug)
    return HttpResponse(status=STATUTS[article] if isinstance(article, Absent) else 204)
