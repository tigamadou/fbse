from drf_spectacular.utils import extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.federation.lecture import presentation
from apps.federation.serializers import PresentationSerializer
from apps.noyau.traduction import PARAMETRE_LANGUE, lire_langue


class PresentationView(APIView):
    """Dates clés, chiffres et ligues."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_federation", parameters=[PARAMETRE_LANGUE], responses={200: PresentationSerializer}
    )
    def get(self, request: Request) -> Response:
        langue = lire_langue(request)
        return Response(PresentationSerializer(presentation(), context={"langue": langue}).data)
