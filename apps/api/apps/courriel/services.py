"""Seul point d'envoi d'e-mails du projet."""

from functools import partial

from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import transaction

from apps.courriel.models import EnvoiCourriel
from apps.courriel.tasks import envoyer


def envoyer_courriel(destinataire: str, type_message: str, sujet: str, texte: str, html: str = "") -> EnvoiCourriel:
    """Journalise le message et le met en file. Il ne part que si la transaction en cours est validée."""
    if "\n" in sujet or "\r" in sujet:
        raise ValueError("Le sujet ne peut pas contenir de retour à la ligne")
    try:
        validate_email(destinataire)
    except ValidationError as erreur:
        raise ValueError(f"Adresse du destinataire invalide : {destinataire!r}") from erreur

    envoi = EnvoiCourriel.objects.create(
        destinataire=destinataire, type_message=type_message, sujet=sujet, texte=texte, html=html
    )
    # robust : une file injoignable est journalisée, elle ne fait pas échouer une action déjà enregistrée
    transaction.on_commit(partial(envoyer.delay, envoi.pk), robust=True)
    return envoi
