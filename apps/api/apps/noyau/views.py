from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.noyau.sante import etat_des_services


class ServicesSerializer(serializers.Serializer[dict[str, bool]]):
    base = serializers.BooleanField()
    cache = serializers.BooleanField()
    stockage = serializers.BooleanField()


class SanteSerializer(serializers.Serializer[dict[str, object]]):
    statut = serializers.ChoiceField(choices=["ok", "degrade"])
    services = ServicesSerializer()


class SanteView(APIView):
    """État de l'API et de ses services."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(operation_id="sante", responses={200: SanteSerializer, 503: SanteSerializer})
    def get(self, request: Request) -> Response:
        services = etat_des_services()
        ok = all(services.values())
        return Response({"statut": "ok" if ok else "degrade", "services": services}, status=200 if ok else 503)
