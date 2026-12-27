from django.urls import path
from django.views.decorators.cache import never_cache

from apps.communautes.views import ListeCommunautesView, etat_communautes

# Un lien ou une communauté retirés doivent l'être aussitôt : aucune réponse n'est mise en cache, erreurs comprises
urlpatterns = [
    path("communautes", never_cache(ListeCommunautesView.as_view()), name="lister-communautes"),
    path("etats/communautes", never_cache(etat_communautes), name="etat-communautes"),
]
