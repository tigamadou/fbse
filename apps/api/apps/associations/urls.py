from django.urls import path
from django.views.decorators.cache import never_cache

from apps.associations.views import (
    FicheAssociationView,
    ListeAssociationsView,
    etat_association,
    etat_associations,
)

# Une association dépubliée doit l'être aussitôt : aucune réponse n'est mise en cache, erreurs comprises
urlpatterns = [
    path("associations", never_cache(ListeAssociationsView.as_view()), name="lister-associations"),
    path("associations/<slug:slug>", never_cache(FicheAssociationView.as_view()), name="lire-association"),
    path("etats/associations", never_cache(etat_associations), name="etat-associations"),
    path("etats/associations/<slug:slug>", never_cache(etat_association), name="etat-association"),
]
