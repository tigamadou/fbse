from django.urls import path
from django.views.decorators.cache import never_cache

from apps.contact.views import ContactView, MessageView, etat_contact

urlpatterns = [
    path("contact", never_cache(ContactView.as_view()), name="contact"),
    path("contact/messages", never_cache(MessageView.as_view()), name="envoyer-message"),
    path("etats/contact", never_cache(etat_contact), name="etat-contact"),
]
