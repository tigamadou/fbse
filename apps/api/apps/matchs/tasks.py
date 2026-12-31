import logging

from celery import shared_task

from apps.matchs import captures
from apps.matchs.models import CopieASupprimer

journal = logging.getLogger(__name__)


@shared_task
def supprimer_les_copies() -> None:
    """Rejoue les suppressions de copies publiques restées en attente."""
    for note in CopieASupprimer.objects.order_by("pk").values_list("pk", flat=True):
        try:
            captures.solder(note)
        except Exception:
            # La note reste : elle sera rejouée
            journal.exception("Copie publique %s : suppression impossible", note)
    restantes = CopieASupprimer.objects.count()
    if restantes:
        accord = "copie publique reste" if restantes == 1 else "copies publiques restent"
        journal.error("%s %s à supprimer", restantes, accord)
