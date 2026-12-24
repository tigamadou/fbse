import json
import logging

from django.http import HttpRequest, HttpResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import extend_schema
from rest_framework.parsers import JSONParser
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.contact.limites import liberer, reserver
from apps.contact.models import Coordonnees, Question
from apps.contact.serializers import (
    ContactSerializer,
    EnvoiSerializer,
    ErreursEnvoiSerializer,
    ReferenceSerializer,
)
from apps.contact.services import enregistrer_message, generer_reference
from apps.contact.validation import SaisieRefusee, valider
from apps.noyau.traduction import PARAMETRE_LANGUE, lire_langue
from apps.noyau.visiteur import adresse_visiteur

# En octets : le plus long corps valide, tout échappé en « \uXXXX », tient dessous
CORPS_MAX = 40_000

journal = logging.getLogger(__name__)


class ContactView(APIView):
    """Coordonnées et questions fréquentes."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(operation_id="lire_contact", parameters=[PARAMETRE_LANGUE], responses={200: ContactSerializer})
    def get(self, request: Request) -> Response:
        langue = lire_langue(request)
        contenu = {"coordonnees": Coordonnees.objects.first(), "questions": Question.objects.filter(publiee=True)}
        return Response(ContactSerializer(contenu, context={"langue": langue}).data)


class CorpsRefuse(ValueError):
    """Code « trop_long » ou « invalide »."""


def _lire_corps(request: HttpRequest) -> dict[str, object]:
    """Objet JSON du corps, borné avant d'être lu en entier. `request.data` de DRF contournerait cette borne."""
    brut = request.read(CORPS_MAX + 1)
    if len(brut) > CORPS_MAX:
        raise CorpsRefuse("trop_long")
    # Un formulaire posté depuis un site tiers ne peut pas annoncer du JSON
    if request.content_type != "application/json":
        raise CorpsRefuse("invalide")
    try:
        corps = json.loads(brut)
    except (ValueError, RecursionError) as erreur:
        raise CorpsRefuse("invalide") from erreur
    if not isinstance(corps, dict):
        raise CorpsRefuse("invalide")
    return corps


class MessageView(APIView):
    """Réception d'un message du formulaire de contact : écriture publique, aucune relecture."""

    authentication_classes = []
    permission_classes = [AllowAny]
    # Pour le schéma seulement : le corps est lu par `_lire_corps`, jamais par DRF
    parser_classes = [JSONParser]

    @extend_schema(
        operation_id="envoyer_message",
        request=EnvoiSerializer,
        responses={201: ReferenceSerializer, 400: ErreursEnvoiSerializer, 429: None},
    )
    def post(self, request: Request) -> Response:
        try:
            corps = _lire_corps(request._request)
        except CorpsRefuse as refus:
            return Response({"corps": [str(refus)]}, status=400)
        # Champ piège rempli : le robot voit un succès, rien n'est enregistré ni envoyé
        if corps.get("site_web") not in (None, ""):
            return Response({"reference": generer_reference(timezone.now())}, status=201)
        try:
            saisie = valider(corps)
        except SaisieRefusee as refus:
            return Response(refus.erreurs, status=400)
        ip = adresse_visiteur(request._request)
        if not reserver(ip, saisie.courriel):
            return Response(status=429)
        try:
            message = enregistrer_message(saisie)
        except Exception as erreur:
            liberer(ip, saisie.courriel)
            # Ni relancée ni tracée : le message d'une erreur de la base peut recopier la saisie
            journal.error("Message de contact non enregistré (%s)", type(erreur).__name__)
            return Response(status=500)
        return Response({"reference": message.reference}, status=201)


# Route d'état, lue par le proxy du site avant le rendu : vue Django simple, sans négociation ni corps
@csrf_exempt
@require_safe
def etat_contact(request: HttpRequest) -> HttpResponse:
    # La lecture ne décide de rien, une page sans question est présente : une base en panne doit donner un 503
    Question.objects.exists()
    return HttpResponse(status=204)
