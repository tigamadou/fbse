import logging
from datetime import datetime, timedelta
from functools import partial
from smtplib import SMTPException

from celery import Task, shared_task
from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from apps.courriel.models import EnvoiCourriel

TENTATIVES_MAX = 5
PREMIER_DELAI = 30  # secondes ; doublé à chaque nouvelle tentative
# E-mails persistants : après l'échec, un essai par intervalle tant que la demande n'est pas trop ancienne
INTERVALLE_APRES_ECHEC = timedelta(hours=1)
DUREE_DE_REPRISE = timedelta(days=3)
# Retard à partir duquel un essai prévu est tenu pour perdu par la file
MARGE_DE_REPRISE = timedelta(minutes=5)

journal = logging.getLogger(__name__)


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


def _delai(essais: int) -> int:
    """Secondes avant la nouvelle tentative qui suit le nombre d'essais donné."""
    return int(PREMIER_DELAI * 2 ** (essais - 1))


def _noter_echec(envoi: EnvoiCourriel, maintenant: datetime) -> None:
    """Décide de la suite après un essai raté."""
    if envoi.tentatives < TENTATIVES_MAX:
        envoi.essai_prevu_le = maintenant + timedelta(seconds=_delai(envoi.tentatives))
        return
    envoi.etat = EnvoiCourriel.Etat.ECHEC
    envoi.essai_prevu_le = None
    if not envoi.persistant:
        return
    if maintenant + INTERVALLE_APRES_ECHEC <= envoi.cree_le + DUREE_DE_REPRISE:
        envoi.essai_prevu_le = maintenant + INTERVALLE_APRES_ECHEC
    else:
        # Ni adresse ni sujet dans les journaux
        journal.error("E-mail %s (%s) abandonné après %s essais", envoi.pk, envoi.type_message, envoi.tentatives)


@shared_task(bind=True, acks_late=True, max_retries=None)
def envoyer(self: Task[..., None], envoi_id: int, essai: int | None = None) -> None:
    """Envoie un message en attente. Sans effet s'il est déjà parti.

    `essai` : nombre d'essais déjà faits quand le message a été publié. S'il ne correspond plus, cet essai a déjà eu
    lieu. Vide pour les messages publiés avant la numérotation.
    """
    with transaction.atomic():
        # Le verrou empêche deux workers d'envoyer le même message
        envoi = (
            EnvoiCourriel.objects.select_for_update().filter(pk=envoi_id, etat=EnvoiCourriel.Etat.EN_ATTENTE).first()
        )
        if envoi is None or (essai is not None and essai != envoi.tentatives):
            return
        envoi.tentatives += 1
        try:
            _expedier(envoi)
        # Tout échec compte : un message impossible à construire ne doit pas être repris sans fin
        except Exception as erreur:
            if not isinstance(erreur, OSError | SMTPException):
                # Sans la trace : son message peut recopier un sujet, une adresse ou un extrait du corps
                journal.error("E-mail %s impossible à envoyer (%s)", envoi.pk, type(erreur).__name__)
            envoi.erreur = str(erreur)
            _noter_echec(envoi, timezone.now())
        else:
            envoi.etat = EnvoiCourriel.Etat.ENVOYE
            envoi.envoye_le = timezone.now()
            envoi.essai_prevu_le = None
            envoi.texte = envoi.html = envoi.erreur = ""
        envoi.save()

    if envoi.etat == EnvoiCourriel.Etat.EN_ATTENTE:
        raise self.retry(args=(envoi_id, envoi.tentatives), countdown=_delai(envoi.tentatives))


@shared_task
def reprendre() -> int:
    """Republie les e-mails que la file a perdus et les échecs persistants arrivés à l'heure. Rend leur nombre.

    Peut s'exécuter deux fois à la fois : les lignes prises sont verrouillées et leur date avancée.
    """
    maintenant = timezone.now()
    with transaction.atomic():
        perdus = Q(etat=EnvoiCourriel.Etat.EN_ATTENTE) & (
            Q(essai_prevu_le__isnull=True) | Q(essai_prevu_le__lte=maintenant - MARGE_DE_REPRISE)
        )
        a_relancer = Q(etat=EnvoiCourriel.Etat.ECHEC, persistant=True, essai_prevu_le__lte=maintenant)
        lignes = list(
            EnvoiCourriel.objects.select_for_update(skip_locked=True)
            .filter(perdus | a_relancer)
            .values_list("pk", "tentatives")
        )
        EnvoiCourriel.objects.filter(pk__in=[pk for pk, _ in lignes]).update(
            etat=EnvoiCourriel.Etat.EN_ATTENTE, essai_prevu_le=maintenant
        )
        for pk, tentatives in lignes:
            # robust : file injoignable, la ligne sera reprise après la marge
            transaction.on_commit(partial(envoyer.delay, pk, tentatives), robust=True)
    return len(lignes)
