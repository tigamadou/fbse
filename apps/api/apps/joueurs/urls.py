from django.urls import path
from django.views.decorators.cache import never_cache

from apps.joueurs.views import FicheJoueurView, ListeJoueursView, TournoisJoueurView, etat_joueur, etat_joueurs

# Une information retenue doit l'être aussitôt : aucune réponse n'est mise en cache, erreurs comprises
urlpatterns = [
    path("joueurs", never_cache(ListeJoueursView.as_view()), name="lister-joueurs"),
    path("joueurs/<slug:slug>", never_cache(FicheJoueurView.as_view()), name="lire-joueur"),
    path("joueurs/<slug:slug>/tournois", never_cache(TournoisJoueurView.as_view()), name="lister-tournois-joueur"),
    path("etats/joueurs", never_cache(etat_joueurs), name="etat-joueurs"),
    path("etats/joueurs/<slug:slug>", never_cache(etat_joueur), name="etat-joueur"),
    # Présent comme la fiche, même sans tournoi
    path("etats/joueurs/<slug:slug>/tournois", never_cache(etat_joueur), name="etat-tournois-joueur"),
]
