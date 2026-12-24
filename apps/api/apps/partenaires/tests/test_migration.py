import pytest
from django.db import connection
from django.db.migrations.executor import MigrationExecutor

# PostgreSQL refuse le DDL derrière les contrôles différés d'une transaction de test
pytestmark = pytest.mark.django_db(transaction=True)

AVANT = ("partenaires", "0001_initial")
APRES = ("partenaires", "0002_partenaire_niveau_description")


def test_les_partenaires_deja_enregistres_deviennent_officiels() -> None:
    try:
        executeur = MigrationExecutor(connection)
        executeur.migrate([AVANT])
        ancien = executeur.loader.project_state([AVANT]).apps.get_model("partenaires", "Partenaire")
        cle = ancien.objects.create(nom="Déjà là").pk

        executeur = MigrationExecutor(connection)
        executeur.migrate([APRES])
        nouveau = executeur.loader.project_state([APRES]).apps.get_model("partenaires", "Partenaire")

        relu = nouveau.objects.get(pk=cle)
        assert (relu.niveau, relu.description_fr, relu.description_en) == ("officiels", "", "")
    finally:
        executeur = MigrationExecutor(connection)
        executeur.migrate(executeur.loader.graph.leaf_nodes())
