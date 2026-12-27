"""Les associations déjà en base reçoivent leur département (spec 3c, § 9)."""

from collections.abc import Iterator
from contextlib import contextmanager
from typing import Any

import pytest
from django.db import connection
from django.db.migrations.executor import MigrationExecutor

pytestmark = pytest.mark.django_db(transaction=True)

AVANT = [("associations", "0001_initial")]
APRES = [("associations", "0002_fiche")]


def migrer(cible: list[tuple[str, str]]) -> Any:
    executeur = MigrationExecutor(connection)
    executeur.migrate(cible)
    return executeur.loader.project_state(cible).apps.get_model("associations", "Association")


@contextmanager
def en_base_d_avant() -> Iterator[Any]:
    try:
        yield migrer(AVANT)
    finally:
        executeur = MigrationExecutor(connection)
        executeur.migrate(executeur.loader.graph.leaf_nodes())


def creer(modele: Any, slug: str, ville: str) -> None:
    modele.objects.create(slug=slug, nom=slug.title(), sigle=slug[:8].upper(), ville=ville)


def test_les_associations_en_base_gardent_leur_ligne_et_recoivent_leur_departement() -> None:
    villes = [
        ("agu", "Abomey-Calavi", "atlantique"),
        ("cec", "Cotonou", "littoral"),
        ("pga", "Parakou", "borgou"),
        ("oes", "Ouidah", "atlantique"),
        ("pfc", "Porto-Novo", "oueme"),
        ("nml", "Natitingou", "atacora"),
        ("zzz", " Cotonou ", "littoral"),
    ]
    with en_base_d_avant() as avant:
        for slug, ville, _ in villes:
            creer(avant, slug, ville)

        apres = migrer(APRES)

        champs = ("slug", "nom", "sigle", "ville", "departement", "publiee")
        assert sorted(apres.objects.values_list(*champs)) == sorted(
            (slug, slug.title(), slug.upper(), ville, departement, True) for slug, ville, departement in villes
        )
        vides = ("presentation_fr", "presentation_en", "telephone", "courriel", "site")
        assert set(apres.objects.values_list(*vides)) == {("", "", "", "", "")}


def test_une_autre_ville_arrete_la_migration() -> None:
    with en_base_d_avant() as avant:
        creer(avant, "cec", "Cotonou")
        creer(avant, "lokossa-club", "Lokossa")
        try:
            with pytest.raises(RuntimeError, match=r"lokossa-club.*Lokossa"):
                migrer(APRES)

            with connection.cursor() as curseur:
                description = connection.introspection.get_table_description(curseur, "associations_association")
            assert "departement" not in [colonne.name for colonne in description]
            assert sorted(avant.objects.values_list("slug", "ville")) == [
                ("cec", "Cotonou"),
                ("lokossa-club", "Lokossa"),
            ]
        finally:
            avant.objects.all().delete()
