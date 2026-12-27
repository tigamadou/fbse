from django.http import HttpRequest, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.communautes.lecture import annuaire, publiees
from apps.communautes.serializers import AnnuaireCommunautesSerializer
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


# Route d'état, lue par le proxy du site avant le rendu : vue Django simple, sans négociation ni corps
@csrf_exempt
@require_safe
def etat_communautes(request: HttpRequest) -> HttpResponse:
    # La lecture ne décide de rien, un annuaire vide est présent : une base en panne doit donner une erreur, donc un 503
    publiees().exists()
    return HttpResponse(status=204)
