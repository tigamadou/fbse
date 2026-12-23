"""Réglages des tests : ceux du projet, sans rien partager avec l'environnement de développement.

Fixés ici, avant le chargement des modèles : un champ de fichier retient son bucket dès sa création.
"""

from config.settings import *

# Double tiret : aucun nom de lot n'en contient, ce bucket ne peut donc pas être celui d'un autre lot
AWS_STORAGE_BUCKET_NAME += "--test"  # noqa: F405
CACHES["default"]["KEY_PREFIX"] = "test"  # noqa: F405
CELERY_BROKER_URL = "memory://"
CELERY_BROKER_TRANSPORT_OPTIONS = {}
