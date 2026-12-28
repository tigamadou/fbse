from django.urls import path
from django.views.decorators.cache import never_cache

from apps.teams.views import FicheTeamView, ListeTeamsView, TournoisTeamView, etat_team, etat_teams

# Une information retenue doit l'être aussitôt : aucune réponse n'est mise en cache, erreurs comprises
urlpatterns = [
    path("teams", never_cache(ListeTeamsView.as_view()), name="lister-teams"),
    path("teams/<slug:slug>", never_cache(FicheTeamView.as_view()), name="lire-team"),
    path("teams/<slug:slug>/tournois", never_cache(TournoisTeamView.as_view()), name="lister-tournois-team"),
    path("etats/teams", never_cache(etat_teams), name="etat-teams"),
    path("etats/teams/<slug:slug>", never_cache(etat_team), name="etat-team"),
    # Présente comme la fiche, même sans tournoi
    path("etats/teams/<slug:slug>/tournois", never_cache(etat_team), name="etat-tournois-team"),
]
