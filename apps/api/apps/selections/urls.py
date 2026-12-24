from django.urls import path
from django.views.decorators.cache import never_cache

from apps.selections.views import ListeSelectionsView, SelectionView, etat_liste, etat_selection

# Une information retenue doit l'être aussitôt : aucune réponse n'est mise en cache, erreurs comprises
urlpatterns = [
    path("selections", never_cache(ListeSelectionsView.as_view()), name="lister-selections"),
    path("selections/<slug:slug>", never_cache(SelectionView.as_view()), name="lire-selection"),
    path("etats/selections", never_cache(etat_liste), name="etat-selections"),
    path("etats/selections/<slug:slug>", never_cache(etat_selection), name="etat-selection"),
]
