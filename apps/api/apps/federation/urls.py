from django.urls import path
from django.views.decorators.cache import never_cache

from apps.federation.views import PresentationView

urlpatterns = [
    path("federation", never_cache(PresentationView.as_view()), name="federation"),
]
