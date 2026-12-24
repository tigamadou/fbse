from celery import shared_task

from apps.contact.services import purger


@shared_task
def purger_messages() -> int:
    """Purge quotidienne des messages de contact. Rend leur nombre."""
    return purger()
