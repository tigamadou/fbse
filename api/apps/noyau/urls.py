from django.urls import path

from apps.noyau.views import SanteView

urlpatterns = [path("sante", SanteView.as_view(), name="sante")]
