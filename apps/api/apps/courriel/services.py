"""Seul point d'envoi d'e-mails du projet."""

from functools import partial

from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import transaction
from django.utils import timezone

from apps.courriel.models import EnvoiCourriel
from apps.courriel.tasks import envoyer


def envoyer_courriel(
    destinataire: str,
    type_message: str,
    sujet: str,
    texte: str,
    html: str = "",
    *,
    repondre_a: str = "",
    persistant: bool = False,
) -> EnvoiCourriel:
    """Journalise le message et le met en file. Il ne part que si la transaction en cours est validée.

    `persistant` : après l'échec, repris toutes les heures pendant trois jours, puis erreur journalisée.
    """
    if "\n" in sujet or "\r" in sujet:
        raise ValueError("Le sujet ne peut pas contenir de retour à la ligne")
    try:
        validate_email(destinataire)
    except ValidationError as erreur:
        raise ValueError(f"Adresse du destinataire invalide : {destinataire!r}") from erreur
    if repondre_a:
        try:
            validate_email(repondre_a)
        except ValidationError as erreur:
            # Sans recopier l'adresse, qui est celle d'un visiteur
            raise ValueError("Adresse de réponse invalide") from erreur

    envoi = EnvoiCourriel.objects.create(
        destinataire=destinataire,
        type_message=type_message,
        sujet=sujet,
        texte=texte,
        html=html,
        repondre_a=repondre_a,
        persistant=persistant,
        essai_prevu_le=timezone.now(),
    )
    # robust : une file injoignable est journalisée, elle ne fait pas échouer une action déjà enregistrée
    transaction.on_commit(partial(envoyer.delay, envoi.pk, 0), robust=True)
    return envoi
