from django.http import HttpRequest, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.noyau.traduction import PARAMETRE_LANGUE, lire_langue
from apps.partenaires.lecture import par_niveau
from apps.partenaires.models import Partenaire
from apps.partenaires.serializers import PartenairesSerializer


class PartenairesView(APIView):
    """Partenaires groupés par niveau."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lister_partenaires",
        parameters=[PARAMETRE_LANGUE],
        responses={200: PartenairesSerializer},
    )
    def get(self, request: Request) -> Response:
        niveaux = [{"cle": cle, "partenaires": partenaires} for cle, partenaires in par_niveau()]
        return Response(PartenairesSerializer({"niveaux": niveaux}, context={"langue": lire_langue(request)}).data)


# Route d'état, lue par le proxy du site avant le rendu : vue Django simple, sans négociation ni corps
@csrf_exempt
@require_safe
def etat_partenaires(request: HttpRequest) -> HttpResponse:
    # La lecture ne décide de rien, une page vide est présente : une base en panne doit donner une erreur, donc un 503
    Partenaire.objects.exists()
    return HttpResponse(status=204)
