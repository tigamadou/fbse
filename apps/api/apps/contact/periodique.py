"""Tâches périodiques de l'app. Aucun import de modèle : les réglages chargent ce module avant les apps."""

from celery.schedules import crontab

PLANIFICATION: dict[str, dict[str, object]] = {
    "contact-purge": {"task": "apps.contact.tasks.purger_messages", "schedule": crontab(hour=3, minute=30)},
}
