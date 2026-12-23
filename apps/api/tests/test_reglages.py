import os
import subprocess
import sys

import pytest
from django.core.exceptions import ImproperlyConfigured

from config.settings import obligatoire


def _demarrer(**variables: str) -> subprocess.CompletedProcess[str]:
    env = {k: v for k, v in os.environ.items() if k not in {"FBSE_ENV", "SECRET_KEY"}} | variables
    return subprocess.run(
        [sys.executable, "-c", "import config.settings"], env=env, capture_output=True, text=True, check=False
    )


def test_hors_local_une_cle_secrete_est_obligatoire() -> None:
    resultat = _demarrer(FBSE_ENV="production")
    assert resultat.returncode != 0
    assert "SECRET_KEY" in resultat.stderr


def test_sans_environnement_declare_les_reglages_locaux_ne_s_appliquent_pas() -> None:
    assert _demarrer().returncode != 0


def test_en_local_aucune_cle_n_est_demandee() -> None:
    assert _demarrer(FBSE_ENV="local").returncode == 0


def test_une_variable_obligatoire_absente_est_nommee() -> None:
    with pytest.raises(ImproperlyConfigured, match="VARIABLE_ABSENTE"):
        obligatoire("VARIABLE_ABSENTE")


def test_sans_adresse_du_site_l_api_ne_demarre_pas() -> None:
    resultat = _demarrer(FBSE_ENV="local", SITE_URL="")
    assert resultat.returncode != 0
    assert "SITE_URL" in resultat.stderr
