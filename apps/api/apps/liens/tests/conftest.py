import types
from collections.abc import Callable

import pytest

from apps.liens.contrat import Contenu, Indisponible

Declarer = Callable[..., None]


@pytest.fixture
def declarer(monkeypatch: pytest.MonkeyPatch) -> Declarer:
    """Remplace les fournisseurs du projet par des modules factices : un par préfixe donné."""

    def _declarer(
        *prefixes: str,
        contenu: Contenu | Indisponible = Indisponible.SUPPRIME,
        joindre: Callable[[str, str], str | None] | None = None,
    ) -> None:
        modules = []
        for prefixe in prefixes:
            module = types.ModuleType(f"liens_{prefixe}")
            module.PREFIXE = prefixe  # type: ignore[attr-defined]
            module.trouver = lambda cible: contenu  # type: ignore[attr-defined]
            if joindre is not None:
                module.joindre = joindre  # type: ignore[attr-defined]
            modules.append(module)
        monkeypatch.setattr("apps.liens.registre.modules_des_apps", lambda nom: iter(modules))

    return _declarer
