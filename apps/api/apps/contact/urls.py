from django.urls import path
from django.views.decorators.cache import never_cache

from apps.contact.views import ContactView, etat_contact

urlpatterns = [
    path("contact", never_cache(ContactView.as_view()), name="contact"),
    path("etats/contact", never_cache(etat_contact), name="etat-contact"),
]
