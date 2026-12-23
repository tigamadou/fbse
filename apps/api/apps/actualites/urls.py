from django.urls import path
from django.views.decorators.cache import never_cache

from apps.actualites.views import ArticleView, ListeActualitesView, etat_article, etat_liste

# Un article change d'état à sa date : aucune réponse n'est mise en cache, erreurs comprises
urlpatterns = [
    path("actualites", never_cache(ListeActualitesView.as_view()), name="lister-actualites"),
    path("actualites/<slug:slug>", never_cache(ArticleView.as_view()), name="lire-article"),
    path("etats/actualites", never_cache(etat_liste), name="etat-actualites"),
    path("etats/actualites/<slug:slug>", never_cache(etat_article), name="etat-article"),
]
