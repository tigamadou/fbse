import os
import socket
import subprocess
import sys
from collections.abc import Iterator

import pytest

from django.conf import settings
from django.core.cache import cache

from config import celery_app


def test_les_tests_ne_publient_pas_dans_la_file_de_developpement() -> None:
    assert celery_app.conf.broker_url.startswith("memory://")


def test_les_tests_ont_leurs_propres_cles_de_cache() -> None:
    assert cache.make_key("a").startswith("test:")
    assert settings.CACHES["default"]["LOCATION"] == os.environ["REDIS_URL_CACHE"]


def duree_d_une_publication_en_echec(adresse: str) -> float:
    """Publie vers `adresse` avec les réglages du projet, dans un processus neuf, et rend la durée de l'échec."""
    # La première publication d'un processus importe puis compile une centaine de modules (l'image n'a pas de .pyc) :
    # sous charge, plusieurs secondes qui ne disent rien de la file. Elle n'est donc pas chronométrée ; un blocage
    # complet reste arrêté par `timeout`.
    script = (
        "import time\n"
        "from config import celery_app\n"
        "def publier():\n"
        "    try:\n        celery_app.send_task('essai')\n"
        "    except Exception as erreur:\n        return type(erreur).__name__\n"
        "publier()\n"
        "debut = time.monotonic()\n"
        "print(publier(), time.monotonic() - debut)\n"
    )
    env = os.environ | {"DJANGO_SETTINGS_MODULE": "config.settings", "REDIS_URL_FILE": adresse}

    resultat = subprocess.run([sys.executable, "-c", script], env=env, capture_output=True, text=True, timeout=30)
    print(resultat.stdout)

    assert "OperationalError" in resultat.stdout, resultat.stderr
    return float(resultat.stdout.split()[1])


@pytest.fixture
def serveur_muet() -> Iterator[str]:
    """Faux Redis local : le système accepte les connexions, personne ne répond."""
    with socket.create_server(("127.0.0.1", 0)) as serveur:
        yield f"redis://127.0.0.1:{serveur.getsockname()[1]}/0"


def test_une_file_injoignable_ne_bloque_pas_la_requete() -> None:
    # 192.0.2.1 est réservée à la documentation : rien n'y répond jamais
    assert duree_d_une_publication_en_echec("redis://192.0.2.1:6379/0") < 8


def test_une_file_muette_ne_bloque_pas_la_requete(serveur_muet: str) -> None:
    assert duree_d_une_publication_en_echec(serveur_muet) < 8
