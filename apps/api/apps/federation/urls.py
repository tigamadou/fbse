from django.urls import path
from django.views.decorators.cache import never_cache

from apps.federation.views import BureauView, PresentationView, etat_bureau

urlpatterns = [
    path("federation", never_cache(PresentationView.as_view()), name="federation"),
    path("federation/bureau", never_cache(BureauView.as_view()), name="bureau-federation"),
    path("etats/federation/bureau", never_cache(etat_bureau), name="etat-bureau-federation"),
]
