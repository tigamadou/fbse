from django.urls import path
from django.views.decorators.cache import never_cache

from apps.partenaires.views import PartenairesView, etat_partenaires

urlpatterns = [
    path("partenaires", never_cache(PartenairesView.as_view()), name="lister-partenaires"),
    path("etats/partenaires", never_cache(etat_partenaires), name="etat-partenaires"),
]
