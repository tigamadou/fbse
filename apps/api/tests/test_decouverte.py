from pathlib import Path

from config.decouverte import apps_locales


def test_une_app_est_un_dossier_avec_apps_py(tmp_path: Path) -> None:
    for nom in ("tournois", "actualites"):
        (tmp_path / nom).mkdir()
        (tmp_path / nom / "apps.py").touch()
    (tmp_path / "brouillon").mkdir()

    assert apps_locales(tmp_path) == ["apps.actualites", "apps.tournois"]


def test_les_apps_du_projet_sont_decouvertes() -> None:
    assert {"apps.comptes", "apps.noyau"} <= set(apps_locales())
