"""Seul point d'envoi d'e-mails du projet."""

from functools import partial
from typing import cast

from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import transaction
from django.db.models import Field
from django.utils import timezone

from apps.courriel.models import EnvoiCourriel
from apps.courriel.tasks import envoyer


def _controler_adresse(adresse: str, champ: str, refus: str) -> None:
    """Refuse une adresse mal formée ou plus longue que sa colonne : `validate_email` en accepte de plus longues.

    Le refus ne recopie pas l'adresse, qui peut être celle d'un visiteur.
    """
    try:
        validate_email(adresse)
        cast("Field[str, str]", EnvoiCourriel._meta.get_field(champ)).run_validators(adresse)
    except ValidationError as erreur:
        raise ValueError(refus) from erreur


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
    _controler_adresse(destinataire, "destinataire", "Adresse du destinataire invalide")
    if repondre_a:
        _controler_adresse(repondre_a, "repondre_a", "Adresse de réponse invalide")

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
