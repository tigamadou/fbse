import os
import subprocess
import sys

from django.conf import settings
from django.core.cache import cache

from config import celery_app


def test_les_tests_ne_publient_pas_dans_la_file_de_developpement() -> None:
    assert celery_app.conf.broker_url.startswith("memory://")


def test_les_tests_ont_leurs_propres_cles_de_cache() -> None:
    assert cache.make_key("a").startswith("test:")
    assert settings.CACHES["default"]["LOCATION"] == os.environ["REDIS_URL_CACHE"]


def test_une_file_muette_ne_bloque_pas_la_requete() -> None:
    # 192.0.2.1 est réservée à la documentation : rien n'y répond jamais
    # Seule la publication est chronométrée : sous charge, démarrer Python et Django prend plusieurs secondes
    script = (
        "import time\n"
        "from config import celery_app\n"
        "celery_app.conf.broker_url  # réglages chargés avant le départ du chronomètre\n"
        "debut = time.monotonic()\n"
        "try:\n    celery_app.send_task('essai')\n"
        "except Exception as erreur:\n    print(type(erreur).__name__, time.monotonic() - debut)\n"
    )
    env = os.environ | {"DJANGO_SETTINGS_MODULE": "config.settings", "REDIS_URL_FILE": "redis://192.0.2.1:6379/0"}

    # `timeout` reste le garde-fou contre un blocage complet
    resultat = subprocess.run([sys.executable, "-c", script], env=env, capture_output=True, text=True, timeout=30)
    print(resultat.stdout)

    assert "OperationalError" in resultat.stdout, resultat.stderr
    assert float(resultat.stdout.split()[1]) < 8
