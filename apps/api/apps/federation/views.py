from django.http import HttpRequest, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.federation.lecture import bureau, presentation
from apps.federation.models import Membre
from apps.federation.serializers import BureauSerializer, PresentationSerializer
from apps.noyau.traduction import PARAMETRE_LANGUE, lire_langue
from apps.selections.lecture import instantane


class PresentationView(APIView):
    """Dates clés, chiffres et ligues."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_federation", parameters=[PARAMETRE_LANGUE], responses={200: PresentationSerializer}
    )
    def get(self, request: Request) -> Response:
        langue = lire_langue(request)
        with instantane():
            return Response(PresentationSerializer(presentation(), context={"langue": langue}).data)


class BureauView(APIView):
    """Mandat, membres, commissions et ligues."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_bureau_federation", parameters=[PARAMETRE_LANGUE], responses={200: BureauSerializer}
    )
    def get(self, request: Request) -> Response:
        langue = lire_langue(request)
        return Response(BureauSerializer(bureau(), context={"langue": langue}).data)


# Route d'état, lue par le proxy du site avant le rendu : vue Django simple, sans négociation ni corps
@csrf_exempt
@require_safe
def etat_bureau(request: HttpRequest) -> HttpResponse:
    # La lecture ne décide de rien, un bureau vide est présent : une base en panne doit donner une erreur, donc un 503
    Membre.objects.exists()
    return HttpResponse(status=204)
