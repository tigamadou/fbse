from django.urls import path

from apps.accueil.views import AccueilView

urlpatterns = [path("accueil", AccueilView.as_view(), name="accueil")]
