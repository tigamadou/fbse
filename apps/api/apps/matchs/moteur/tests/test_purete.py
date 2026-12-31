import ast
import sys
from pathlib import Path

import pytest

MODULES = sorted(Path(__file__).parents[1].glob("*.py"))


def test_le_moteur_a_des_modules() -> None:
    assert MODULES


@pytest.mark.parametrize("module", MODULES, ids=lambda chemin: chemin.name)
def test_le_moteur_n_importe_que_la_bibliotheque_standard(module: Path) -> None:
    permis = set(sys.stdlib_module_names) - {"random", "datetime", "secrets", "time"}
    for noeud in ast.walk(ast.parse(module.read_text(encoding="utf-8"))):
        if isinstance(noeud, ast.Import):
            noms = [alias.name for alias in noeud.names]
        elif isinstance(noeud, ast.ImportFrom) and noeud.level == 0:
            noms = [noeud.module or ""]
        else:
            continue
        for nom in noms:
            assert nom.split(".")[0] in permis, f"{module.name} importe {nom}"
