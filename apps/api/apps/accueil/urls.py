from django.urls import path
from django.views.decorators.cache import never_cache

from apps.accueil.views import AccueilView

urlpatterns = [path("accueil", never_cache(AccueilView.as_view()), name="accueil")]
