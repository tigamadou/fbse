from django.urls import path
from django.views.decorators.cache import never_cache

from apps.legal.views import VersionLegaleView, etat_version_legale

# Le site montre la dernière version publiée dès sa publication : aucune réponse n'est mise en cache, erreurs comprises
urlpatterns = [
    path("legal/<slug:document>", never_cache(VersionLegaleView.as_view()), name="lire-version-legale"),
    path("etats/legal/<slug:document>", never_cache(etat_version_legale), name="etat-version-legale"),
]
