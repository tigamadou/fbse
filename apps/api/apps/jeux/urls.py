from django.urls import path
from django.views.decorators.cache import never_cache

from apps.jeux.views import FicheJeuView, ListeJeuxView, etat_jeu, etat_jeux

# Un jeu désactivé ou un règlement retiré doit l'être aussitôt : aucune réponse n'est mise en cache, erreurs comprises
urlpatterns = [
    path("jeux", never_cache(ListeJeuxView.as_view()), name="lister-jeux"),
    path("jeux/<slug:slug>", never_cache(FicheJeuView.as_view()), name="lire-jeu"),
    path("etats/jeux", never_cache(etat_jeux), name="etat-jeux"),
    path("etats/jeux/<slug:slug>", never_cache(etat_jeu), name="etat-jeu"),
]
