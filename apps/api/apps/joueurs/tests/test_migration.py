"""Les joueurs déjà en base reçoivent leur lien « j » (spec 3b, § 10)."""

import pytest
from django.db import connection
from django.db.migrations.executor import MigrationExecutor

pytestmark = pytest.mark.django_db(transaction=True)

AVANT = [("joueurs", "0001_initial")]
APRES = [("joueurs", "0003_liens_courts")]
LIENS = ("liens", "0002_permanence")


def test_les_joueurs_deja_en_base_recoivent_leur_lien() -> None:
    executeur = MigrationExecutor(connection)
    try:
        executeur.migrate(AVANT)
        modeles = executeur.loader.project_state([*AVANT, LIENS]).apps
        joueurs_avant, liens_avant = modeles.get_model("joueurs", "Joueur"), modeles.get_model("liens", "Lien")

        def creer(slug: str) -> str:
            return str(joueurs_avant.objects.create(pseudo=slug, slug=slug).pk)

        kpakpato, coffi, sika, agbo = map(creer, ("kpakpato", "coffi_fc", "sika", "agbo"))
        liens_avant.objects.create(prefixe="j", code="sika", cible="0")
        liens_avant.objects.create(prefixe="j", code="ancien", cible=agbo)

        executeur = MigrationExecutor(connection)
        executeur.migrate(APRES)
        modeles = executeur.loader.project_state([*APRES, LIENS]).apps
        joueurs, liens = modeles.get_model("joueurs", "Joueur"), modeles.get_model("liens", "Lien")

        codes = dict(liens.objects.filter(prefixe="j").exclude(cible="0").values_list("cible", "code"))
        assert liens.objects.filter(prefixe="j").count() == 5
        assert set(codes) == {kpakpato, coffi, sika, agbo}
        assert (codes[kpakpato], codes[agbo]) == ("kpakpato", "ancien")
        for cible in (coffi, sika):
            assert len(codes[cible]) == 4
        assert codes[sika] != "sika"
        assert set(joueurs.objects.values_list("masque", flat=True)) == {False}
    finally:
        executeur = MigrationExecutor(connection)
        executeur.migrate(executeur.loader.graph.leaf_nodes())


def test_la_migration_ne_nomme_aucun_joueur_existant() -> None:
    avant, apres = [("joueurs", "0003_liens_courts")], [("joueurs", "0004_noms")]
    executeur = MigrationExecutor(connection)
    try:
        executeur.migrate(avant)
        joueurs = executeur.loader.project_state(avant).apps.get_model("joueurs", "Joueur")
        joueurs.objects.create(pseudo="Sika", slug="sika")

        executeur = MigrationExecutor(connection)
        executeur.migrate(apres)
        joueurs = executeur.loader.project_state(apres).apps.get_model("joueurs", "Joueur")

        assert list(joueurs.objects.values_list("prenom", "nom")) == [("", "")]
    finally:
        executeur = MigrationExecutor(connection)
        executeur.migrate(executeur.loader.graph.leaf_nodes())
