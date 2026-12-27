from collections.abc import Callable
from functools import wraps

from django.conf import settings
from django.http import HttpRequest, HttpResponse, HttpResponseRedirect
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_safe
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.liens.contrat import Contenu, Texte
from apps.liens.serializers import ErreurLienSerializer, LienCourtSerializer, LienServiceSerializer
from apps.liens.services import Absent, resoudre, resoudre_service

STATUTS = {Absent.INTROUVABLE: 404, Absent.SUPPRIME: 410}
PARAMETRE_LANGUE = OpenApiParameter("langue", str, enum=["fr", "en"], description="Français à défaut")


def texte_servi(request: Request, contenu: Contenu) -> tuple[str, Texte]:
    """La langue réellement servie et ses textes : le français quand l'anglais manque."""
    if request.query_params.get("langue") == "en" and contenu.en is not None:
        return "en", contenu.en
    return "fr", contenu.fr


class LireLienView(APIView):
    """Adresse courte, page, titre et sur-titre d'un lien, dans la langue demandée."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_lien",
        parameters=[PARAMETRE_LANGUE],
        responses={200: LienCourtSerializer, 404: ErreurLienSerializer, 410: ErreurLienSerializer},
    )
    def get(self, request: Request, prefixe: str, code: str) -> Response:
        resultat = resoudre(prefixe, code)
        if isinstance(resultat, Absent):
            return Response({"detail": resultat.value}, status=STATUTS[resultat])

        lien, contenu = resultat
        langue, texte = texte_servi(request, contenu)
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


class LireLienServiceView(APIView):
    """Comme la lecture d'un lien court, pour un service externe ; l'adresse du groupe n'est pas rendue."""

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        operation_id="lire_lien_service",
        parameters=[PARAMETRE_LANGUE],
        responses={200: LienServiceSerializer, 404: ErreurLienSerializer, 410: ErreurLienSerializer},
    )
    def get(self, request: Request, prefixe: str, code: str, service: str) -> Response:
        resultat = resoudre_service(prefixe, code, service)
        if isinstance(resultat, Absent):
            return Response({"detail": resultat.value}, status=STATUTS[resultat])

        lien, contenu, demande, _ = resultat
        langue, texte = texte_servi(request, contenu)
        return Response(
            {
                "prefixe": lien.prefixe,
                "code": lien.code,
                "adresse_courte": f"{settings.SITE_URL}/{lien.prefixe}/{lien.code}/{demande.value}",
                "page": contenu.page,
                "titre": texte.titre,
                "surtitre": demande.label,
                "langue": langue,
                "service": {"cle": demande.value, "nom": demande.label},
            }
        )


def non_reference(vue: Callable[..., HttpResponse]) -> Callable[..., HttpResponse]:
    """Ferme toutes les réponses de la vue aux moteurs de recherche."""

    @wraps(vue)
    def enveloppe(request: HttpRequest, *args: str, **kwargs: str) -> HttpResponse:
        reponse = vue(request, *args, **kwargs)
        reponse["X-Robots-Tag"] = "noindex, nofollow"
        return reponse

    return enveloppe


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
@non_reference
@require_safe
def service_externe(request: HttpRequest, prefixe: str, code: str, service: str) -> HttpResponse:
    """La seule redirection qui sort du site : vers l'adresse normalisée à la requête même, ou statut seul."""
    resultat = resoudre_service(prefixe, code, service)
    if isinstance(resultat, Absent):
        return HttpResponse(status=STATUTS[resultat])
    return HttpResponseRedirect(resultat[3])
