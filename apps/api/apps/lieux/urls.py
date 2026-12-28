from django.urls import path
from django.views.decorators.cache import never_cache

from apps.lieux.views import FicheLieuView, ListeLieuxView, etat_lieu, etat_lieux

# Un lieu dépublié ou un accord retiré doit l'être aussitôt : aucune réponse n'est mise en cache, erreurs comprises
urlpatterns = [
    path("lieux", never_cache(ListeLieuxView.as_view()), name="lister-lieux"),
    path("lieux/<slug:slug>", never_cache(FicheLieuView.as_view()), name="lire-lieu"),
    path("etats/lieux", never_cache(etat_lieux), name="etat-lieux"),
    path("etats/lieux/<slug:slug>", never_cache(etat_lieu), name="etat-lieu"),
]
