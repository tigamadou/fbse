from django.http import HttpRequest, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.contact.models import Coordonnees, Question
from apps.contact.serializers import ContactSerializer
from apps.noyau.traduction import PARAMETRE_LANGUE, lire_langue


class ContactView(APIView):
    """Coordonnées et questions fréquentes."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(operation_id="lire_contact", parameters=[PARAMETRE_LANGUE], responses={200: ContactSerializer})
    def get(self, request: Request) -> Response:
        langue = lire_langue(request)
        contenu = {"coordonnees": Coordonnees.objects.first(), "questions": Question.objects.filter(publiee=True)}
        return Response(ContactSerializer(contenu, context={"langue": langue}).data)


# Route d'état, lue par le proxy du site avant le rendu : vue Django simple, sans négociation ni corps
@csrf_exempt
@require_safe
def etat_contact(request: HttpRequest) -> HttpResponse:
    # La lecture ne décide de rien, une page sans question est présente : une base en panne doit donner un 503
    Question.objects.exists()
    return HttpResponse(status=204)
