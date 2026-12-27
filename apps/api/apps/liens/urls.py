from collections.abc import Callable
from functools import wraps

from django.http import HttpRequest
from django.http.response import HttpResponseBase
from django.urls import path

from apps.liens.views import LireLienServiceView, LireLienView, aller, service_externe

Vue = Callable[..., HttpResponseBase]


def sans_cache(vue: Vue) -> Vue:
    """L'état d'un lien change avec son contenu : aucune réponse n'est mise en cache, erreurs comprises."""

    @wraps(vue)
    def enveloppe(request: HttpRequest, *args: str, **kwargs: str) -> HttpResponseBase:
        reponse = vue(request, *args, **kwargs)
        reponse["Cache-Control"] = "no-store"
        return reponse

    return enveloppe


urlpatterns = [
    path("liens/<str:prefixe>/<str:code>", sans_cache(LireLienView.as_view()), name="lire-lien"),
    path("liens/<str:prefixe>/<str:code>/aller", sans_cache(aller), name="aller-lien"),
    path("liens/<str:prefixe>/<str:code>/<str:service>/aller", sans_cache(service_externe), name="aller-service"),
    # Après « aller-lien » : « aller » n'est pas un service
    path(
        "liens/<str:prefixe>/<str:code>/<str:service>",
        sans_cache(LireLienServiceView.as_view()),
        name="lire-lien-service",
    ),
]
