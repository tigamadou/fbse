from django.urls import path
from django.views.decorators.cache import never_cache

from apps.textes.views import ListeTextesView, etat_textes

# Un texte retiré doit disparaître aussitôt : aucune réponse n'est mise en cache, erreurs comprises
urlpatterns = [
    path("federation/textes", never_cache(ListeTextesView.as_view()), name="lister-textes"),
    path("etats/federation/textes", never_cache(etat_textes), name="etat-textes"),
]
