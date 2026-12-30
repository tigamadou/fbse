from django.urls import path
from django.views.decorators.cache import never_cache

from apps.tournois.views import (
    AgendaTournoiView,
    CalendrierView,
    FicheTournoiView,
    ListeTournoisView,
    ParticipantsTournoiView,
    etat_calendrier,
    etat_participants,
    etat_tournoi,
    etat_tournois,
)

# Un tournoi remis en brouillon doit disparaître aussitôt : aucune réponse n'est mise en cache, erreurs comprises
urlpatterns = [
    path("tournois", never_cache(ListeTournoisView.as_view()), name="lister-tournois"),
    path("tournois/<slug:slug>", never_cache(FicheTournoiView.as_view()), name="lire-tournoi"),
    path(
        "tournois/<slug:slug>/participants",
        never_cache(ParticipantsTournoiView.as_view()),
        name="lire-participants",
    ),
    path(
        "tournois/<slug:slug>/agenda.ics",
        never_cache(AgendaTournoiView.as_view()),
        name="lire-agenda-tournoi",
    ),
    path("etats/tournois", never_cache(etat_tournois), name="etat-tournois"),
    path("etats/tournois/<slug:slug>", never_cache(etat_tournoi), name="etat-tournoi"),
    path("etats/tournois/<slug:slug>/participants", never_cache(etat_participants), name="etat-participants"),
    path("calendrier", never_cache(CalendrierView.as_view()), name="lire-calendrier"),
    path("etats/calendrier", never_cache(etat_calendrier), name="etat-calendrier"),
]
