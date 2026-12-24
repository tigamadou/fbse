from django.http import HttpRequest, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.noyau.traduction import PARAMETRE_LANGUE, lire_langue
from apps.textes.lecture import lister
from apps.textes.models import Document
from apps.textes.serializers import TextesSerializer


class ListeTextesView(APIView):
    """Textes officiels publiés, groupés par famille, et le compte de chaque famille."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lister_textes",
        parameters=[
            PARAMETRE_LANGUE,
            OpenApiParameter("famille", str, description="Ignorée si elle est inconnue"),
            OpenApiParameter("q", str, description="Recherche dans le titre, 100 caractères au plus"),
        ],
        responses={200: TextesSerializer},
    )
    def get(self, request: Request) -> Response:
        langue = lire_langue(request)
        liste = lister(request.query_params.get("famille", ""), request.query_params.get("q", ""), langue)
        donnees = {
            "total": liste.total,
            "familles": [{"cle": cle, "total": total} for cle, total in liste.familles],
            "documents": liste.documents,
        }
        return Response(TextesSerializer(donnees, context={"langue": langue}).data)


# Route d'état, lue par le proxy du site avant le rendu : vue Django simple, sans négociation ni corps
@csrf_exempt
@require_safe
def etat_textes(request: HttpRequest) -> HttpResponse:
    # La lecture ne décide de rien, une liste vide est présente : une base en panne doit donner une erreur, donc un 503
    Document.objects.filter(publie=True).exists()
    return HttpResponse(status=204)
