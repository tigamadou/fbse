from drf_spectacular.utils import extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accueil.serializers import AccueilSerializer
from apps.accueil.services import composer
from apps.noyau.traduction import PARAMETRE_LANGUE, lire_langue
from apps.selections.lecture import instantane


class AccueilView(APIView):
    """Toute la page d'accueil en un appel."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(operation_id="accueil", parameters=[PARAMETRE_LANGUE], responses={200: AccueilSerializer})
    def get(self, request: Request) -> Response:
        langue = lire_langue(request)
        with instantane():
            return Response(AccueilSerializer(composer(), context={"langue": langue}).data)
