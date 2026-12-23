from django.conf import settings
from django.http import HttpRequest, HttpResponse, HttpResponseRedirect
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.liens.serializers import ErreurLienSerializer, LienCourtSerializer
from apps.liens.services import Absent, resoudre

STATUTS = {Absent.INTROUVABLE: 404, Absent.SUPPRIME: 410}


class LireLienView(APIView):
    """Adresse courte, page, titre et sur-titre d'un lien, dans la langue demandée."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_lien",
        parameters=[OpenApiParameter("langue", str, enum=["fr", "en"], description="Français à défaut")],
        responses={200: LienCourtSerializer, 404: ErreurLienSerializer, 410: ErreurLienSerializer},
    )
    def get(self, request: Request, prefixe: str, code: str) -> Response:
        resultat = resoudre(prefixe, code)
        if isinstance(resultat, Absent):
            return Response({"detail": resultat.value}, status=STATUTS[resultat])

        lien, contenu = resultat
        langue, texte = "fr", contenu.fr
        if request.query_params.get("langue") == "en" and contenu.en is not None:
            langue, texte = "en", contenu.en
        return Response(
            {
                "prefixe": lien.prefixe,
                "code": lien.code,
                "adresse_courte": f"{settings.SITE_URL}/{lien.prefixe}/{lien.code}",
                "page": contenu.page,
                "titre": texte.titre,
                "surtitre": texte.surtitre,
                "langue": langue,
            }
        )


# Vues Django simples : aucune négociation de contenu, donc jamais de 406 pour un navigateur ou un robot
@csrf_exempt
@require_safe
def aller(request: HttpRequest, prefixe: str, code: str) -> HttpResponse:
    """Appelée par le proxy : redirection temporaire vers la page, ou statut seul."""
    resultat = resoudre(prefixe, code)
    if isinstance(resultat, Absent):
        return HttpResponse(status=STATUTS[resultat])
    return HttpResponseRedirect(resultat[1].page)


@csrf_exempt
@require_safe
def service_externe(request: HttpRequest, prefixe: str, code: str, service: str) -> HttpResponse:
    """Troisième partie d'un lien, réservée aux services externes (spec 3c)."""
    return HttpResponse(status=404)
