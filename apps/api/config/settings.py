"""Réglages de l'API. Tout ce qui varie d'un environnement à l'autre vient des variables d'environnement."""

import os
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured

from config.decouverte import apps_locales, planification_periodique

BASE_DIR = Path(__file__).resolve().parent.parent


def obligatoire(nom: str) -> str:
    valeur = os.environ.get(nom, "")
    if not valeur:
        raise ImproperlyConfigured(f"Variable d'environnement {nom} absente")
    return valeur


FBSE_ENV = os.environ.get("FBSE_ENV", "production")
LOCAL = FBSE_ENV == "local"
# Lot d'agent dont dépend cet environnement ; vide dans le dépôt principal
AGENT_LOT = os.environ.get("AGENT_LOT", "")

DEBUG = LOCAL
SECRET_KEY = "cle-locale-sans-valeur" if LOCAL else obligatoire("SECRET_KEY")
ALLOWED_HOSTS = ["localhost", "127.0.0.1", "api", "proxy"] if LOCAL else obligatoire("ALLOWED_HOSTS").split(",")

INSTALLED_APPS = [
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.postgres",
    "rest_framework",
    "drf_spectacular",
    *apps_locales(),
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.locale.LocaleMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"
APPEND_SLASH = False

# Base des adresses publiques : liens courts imprimés sur les affiches
SITE_URL = obligatoire("SITE_URL").rstrip("/")

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "HOST": obligatoire("DB_HOST"),
        "NAME": obligatoire("DB_NAME"),
        "USER": obligatoire("DB_USER"),
        "PASSWORD": obligatoire("DB_PASSWORD"),
        "OPTIONS": {"connect_timeout": 3},
    }
}
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.redis.RedisCache",
        "LOCATION": obligatoire("REDIS_URL_CACHE"),
        "OPTIONS": {"socket_connect_timeout": 2, "socket_timeout": 2},
    }
}

# Fichiers envoyés. Le stockage par défaut est privé : un oubli ne publie rien.
STORAGES = {
    "default": {"BACKEND": "apps.noyau.stockage.StockagePrive"},
    "public": {"BACKEND": "apps.noyau.stockage.StockagePublic"},
}
AWS_S3_ENDPOINT_URL = obligatoire("S3_ENDPOINT")
S3_ENDPOINT_NAVIGATEUR = obligatoire("S3_ENDPOINT_NAVIGATEUR")
AWS_STORAGE_BUCKET_NAME = obligatoire("S3_BUCKET")
AWS_S3_ACCESS_KEY_ID = obligatoire("S3_ACCESS_KEY")
AWS_S3_SECRET_ACCESS_KEY = obligatoire("S3_SECRET_KEY")
AWS_S3_REGION_NAME = os.environ.get("S3_REGION", "us-east-1")
AWS_S3_ADDRESSING_STYLE = "path"
AWS_S3_FILE_OVERWRITE = False

CELERY_BROKER_URL = obligatoire("REDIS_URL_FILE")
# Une file injoignable ou muette ne doit pas bloquer une requête : une seule nouvelle tentative, puis l'erreur est
# journalisée. socket_timeout borne aussi les lectures du worker et de Beat : il dépasse leur attente normale (BRPOP, 1 s).
CELERY_BROKER_TRANSPORT_OPTIONS: dict[str, object] = {"socket_connect_timeout": 2, "socket_timeout": 2}
CELERY_TASK_PUBLISH_RETRY_POLICY = {"max_retries": 1, "interval_start": 0}
CELERY_TASK_IGNORE_RESULT = True
CELERY_BROKER_CONNECTION_RETRY_ON_STARTUP = True
# Planifiées par Beat dans le worker ; son fichier d'état reste hors du dépôt monté sur /app
CELERY_BEAT_SCHEDULE = planification_periodique()
CELERY_BEAT_SCHEDULE_FILENAME = "/tmp/celerybeat-schedule"  # noqa: S108

# En local, tout part vers Mailpit. Les réglages SMTP de l'administration viendront au plan 6.
MAILERS = {
    "default": {
        "BACKEND": "django.core.mail.backends.smtp.EmailBackend",
        "OPTIONS": {"host": obligatoire("EMAIL_HOST"), "port": int(obligatoire("EMAIL_PORT")), "timeout": 10},
    }
}
DEFAULT_FROM_EMAIL = "FBSE <noreply@fbse.bj>"

AUTH_USER_MODEL = "comptes.Utilisateur"
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": f"django.contrib.auth.password_validation.{nom}"}
    for nom in (
        "UserAttributeSimilarityValidator",
        "MinimumLengthValidator",
        "CommonPasswordValidator",
        "NumericPasswordValidator",
    )
]
SESSION_COOKIE_SECURE = CSRF_COOKIE_SECURE = not LOCAL

LANGUAGE_CODE = "fr"
LANGUAGES = [("fr", "Français"), ("en", "English")]
TIME_ZONE = "Africa/Porto-Novo"
USE_TZ = True

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ["rest_framework.authentication.SessionAuthentication"],
    # Fermé par défaut : chaque vue publique le déclare
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
}
SPECTACULAR_SETTINGS = {
    "TITLE": "API FBSE",
    "VERSION": "1.0.0",
    "SERVE_INCLUDE_SCHEMA": False,
}
