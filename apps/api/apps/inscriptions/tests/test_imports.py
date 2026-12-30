"""« nombres » est lu par les tournois, les joueurs et les teams : ses imports décident des cycles."""

import ast
import sys
from pathlib import Path

import pytest

APP = Path(__file__).resolve().parents[1]


def importes(fichier: str) -> set[str]:
    """Modules importés à l'exécution, hors bibliothèque standard ; « django » les résume tous."""
    noms: set[str] = set()
    arbre = ast.parse((APP / fichier).read_text())
    # Les imports réservés au typage ne s'exécutent pas
    arbre.body = [n for n in arbre.body if not (isinstance(n, ast.If) and ast.unparse(n.test) == "TYPE_CHECKING")]
    for noeud in ast.walk(arbre):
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


@pytest.mark.parametrize(
    ("fichier", "attendus"),
    [
        ("models.py", {"django"}),
        (
            "nombres.py",
            {
                "django",
                "apps.inscriptions.models",
                "apps.selections.mineurs",
                "apps.teams.models",
                "apps.tournois.models",
                "apps.tournois.lecture",
            },
        ),
        (
            "joues.py",
            {
                "django",
                "apps.inscriptions.nombres",
                "apps.joueurs.models",
                "apps.joueurs.recherche",
                "apps.teams.models",
                "apps.tournois.models",
            },
        ),
    ],
)
def test_les_imports_restent_sans_cycle(fichier: str, attendus: set[str]) -> None:
    assert importes(fichier) == attendus
