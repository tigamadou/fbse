from django.http import HttpRequest, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import extend_schema
from rest_framework.exceptions import NotFound
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.legal.lecture import derniere_publiee
from apps.legal.serializers import ErreurVersionSerializer, VersionLegaleSerializer
from apps.noyau.traduction import PARAMETRE_LANGUE, lire_langue


class VersionLegaleView(APIView):
    """Dernière version publiée d'un document légal."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_version_legale",
        parameters=[PARAMETRE_LANGUE],
        responses={200: VersionLegaleSerializer, 404: ErreurVersionSerializer},
    )
    def get(self, request: Request, document: str) -> Response:
        langue = lire_langue(request)
        # Un document inconnu interroge aussi la base : une panne donne toujours une erreur, jamais un 404
        version = derniere_publiee(document)
        if version is None:
            raise NotFound("Aucune version publiée de ce document")
        return Response(VersionLegaleSerializer(version, context={"langue": langue}).data)


# Route d'état, lue par le proxy du site avant le rendu : vue Django simple, sans négociation ni corps
@csrf_exempt
@require_safe
def etat_version_legale(request: HttpRequest, document: str) -> HttpResponse:
    return HttpResponse(status=404 if derniere_publiee(document) is None else 204)
