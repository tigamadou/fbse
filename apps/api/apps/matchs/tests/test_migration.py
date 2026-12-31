"""Les liens « b » des tournois d'avant sont repris au code de leur lien « t »."""

import pytest
from django.db import connection
from django.db.migrations.executor import MigrationExecutor

from apps.liens.models import Lien
from apps.liens.services import creer_lien

pytestmark = pytest.mark.django_db(transaction=True)


def migrer(*cible: tuple[str, str]) -> None:
    executeur = MigrationExecutor(connection)
    executeur.migrate(list(cible) or executeur.loader.graph.leaf_nodes())


def test_les_liens_t_recoivent_leur_lien_b_sans_doublon() -> None:
    migrer(("matchs", "0001_initial"))
    try:
        creer_lien("t", "1", "otk3")
        creer_lien("t", "1", "second")
        creer_lien("t", "2", "otk4")
        creer_lien("b", "2", "otk4")
        creer_lien("j", "3", "ado")
    finally:
        migrer()

    repris = [("1", "otk3"), ("1", "second"), ("2", "otk4")]
    assert sorted(Lien.objects.filter(prefixe="b").values_list("cible", "code")) == repris

    migrer(("matchs", "0001_initial"))
    migrer()

    assert sorted(Lien.objects.filter(prefixe="b").values_list("cible", "code")) == repris
