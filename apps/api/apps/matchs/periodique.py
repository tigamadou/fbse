"""Tâches périodiques de l'app. Aucun import de modèle : les réglages chargent ce module avant les apps."""

from celery.schedules import crontab

PLANIFICATION: dict[str, dict[str, object]] = {
    "matchs-copies": {"task": "apps.matchs.tasks.supprimer_les_copies", "schedule": crontab(minute="*/5")},
}
