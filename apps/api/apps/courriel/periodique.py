"""Tâches périodiques de l'app. Aucun import de modèle : les réglages chargent ce module avant les apps."""

from celery.schedules import crontab

PLANIFICATION: dict[str, dict[str, object]] = {
    "courriel-reprise": {"task": "apps.courriel.tasks.reprendre", "schedule": crontab(minute="*/5")},
}
