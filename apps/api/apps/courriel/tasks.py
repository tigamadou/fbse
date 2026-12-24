from smtplib import SMTPException

from celery import Task, shared_task
from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.db import transaction
from django.utils import timezone

from apps.courriel.models import EnvoiCourriel

TENTATIVES_MAX = 5
PREMIER_DELAI = 30  # secondes ; doublé à chaque nouvelle tentative


def _expedier(envoi: EnvoiCourriel) -> None:
    message = EmailMultiAlternatives(
        subject=envoi.sujet,
        body=envoi.texte,
        to=[envoi.destinataire],
        reply_to=[envoi.repondre_a] if envoi.repondre_a else None,
        # Étiquette lue par Mailpit : chaque lot d'agent retrouve ses propres messages
        headers={"X-Tags": f"lot-{settings.AGENT_LOT or 'principal'}"} if settings.LOCAL else {},
    )
    if envoi.html:
        message.attach_alternative(envoi.html, "text/html")
    message.send()


@shared_task(bind=True, acks_late=True, max_retries=None)
def envoyer(self: Task[[int], None], envoi_id: int) -> None:
    """Envoie un message en attente. Sans effet s'il est déjà parti."""
    with transaction.atomic():
        # Le verrou empêche deux workers d'envoyer le même message
        envoi = (
            EnvoiCourriel.objects.select_for_update().filter(pk=envoi_id, etat=EnvoiCourriel.Etat.EN_ATTENTE).first()
        )
        if envoi is None:
            return
        envoi.tentatives += 1
        try:
            _expedier(envoi)
        except (OSError, SMTPException) as erreur:
            envoi.erreur = str(erreur)
            if envoi.tentatives >= TENTATIVES_MAX:
                envoi.etat = EnvoiCourriel.Etat.ECHEC
        else:
            envoi.etat = EnvoiCourriel.Etat.ENVOYE
            envoi.envoye_le = timezone.now()
            envoi.texte = envoi.html = envoi.erreur = ""
        envoi.save()

    if envoi.etat == EnvoiCourriel.Etat.EN_ATTENTE:
        raise self.retry(countdown=PREMIER_DELAI * 2 ** (envoi.tentatives - 1))
