"""Le sens des imports évite les cycles : « tournois » et « inscriptions » ignorent « matchs »."""

import ast
import sys
from pathlib import Path

import pytest

APPS = Path(__file__).resolve().parents[2]


def importes(fichier: Path) -> set[str]:
    """Tous les imports, locaux compris, hors bibliothèque standard ; « django » les résume tous."""
    noms: set[str] = set()
    for noeud in ast.walk(ast.parse(fichier.read_text())):
        if isinstance(noeud, ast.Import):
            noms.update(alias.name for alias in noeud.names)
        elif isinstance(noeud, ast.ImportFrom):
            assert noeud.module is not None
            assert noeud.level == 0
            noms.add(noeud.module)
    return {
        "django" if nom.startswith("django.") else nom
        for nom in noms
        if nom.partition(".")[0] not in sys.stdlib_module_names
    }


@pytest.mark.parametrize("app", ["tournois", "inscriptions"])
def test_les_apps_lues_par_les_matchs_ne_les_importent_pas(app: str) -> None:
    fichiers = [f for f in (APPS / app).rglob("*.py") if not {"tests", "migrations"} & set(f.parts)]
    fautifs = {f.name for f in fichiers if any(n.startswith("apps.matchs") for n in importes(f))}

    assert fichiers
    assert fautifs == set()


def test_les_modeles_n_importent_que_django() -> None:
    assert importes(APPS / "matchs" / "models.py") == {"django"}


def test_la_lecture_n_importe_que_django_des_modeles_et_le_moteur() -> None:
    assert importes(APPS / "matchs" / "lecture.py") <= {
        "django",
        "apps.matchs.models",
        "apps.matchs.moteur",
        "apps.tournois.models",
    }
