"""Les jeux actifs avant la migration 0003 sont tenus pour ouverts (spec 3a, § 5)."""

import pytest
from django.db import connection
from django.db.migrations.executor import MigrationExecutor

pytestmark = pytest.mark.django_db(transaction=True)

AVANT = [("jeux", "0002_fiche")]
APRES = [("jeux", "0003_ouvrir_les_jeux_actifs")]


def test_les_jeux_actifs_sont_ouverts_et_recoivent_leur_lien() -> None:
    executeur = MigrationExecutor(connection)
    try:
        executeur.migrate(AVANT)
        modeles = executeur.loader.project_state([*AVANT, ("liens", "0002_permanence")]).apps
        jeux_avant, liens_avant = modeles.get_model("jeux", "Jeu"), modeles.get_model("liens", "Lien")

        def creer(code: str, **champs: object) -> str:
            jeu = jeux_avant.objects.create(nom=code, code=code, slug=f"jeu-{jeux_avant.objects.count()}", **champs)
            return str(jeu.pk)

        premier = creer("eFB", ordre=1)
        second = creer("EFB", ordre=2)
        court = creer("A", ordre=3)
        inactif = creer("OFF", ordre=4, actif=False)
        deja_lie = creer("DJ", ordre=5)
        liens_avant.objects.create(prefixe="g", code="ancien", cible=deja_lie)

        executeur = MigrationExecutor(connection)
        executeur.migrate(APRES)
        modeles = executeur.loader.project_state([*APRES, ("liens", "0002_permanence")]).apps
        jeux, liens = modeles.get_model("jeux", "Jeu"), modeles.get_model("liens", "Lien")

        ouverts = {str(jeu.pk) for jeu in jeux.objects.exclude(ouvert_le=None)}
        codes = dict(liens.objects.filter(prefixe="g").values_list("cible", "code"))
        assert ouverts == {premier, second, court, deja_lie}
        assert liens.objects.filter(prefixe="g").count() == 4
        assert set(codes) == ouverts
        assert codes[premier] == "efb"
        assert codes[deja_lie] == "ancien"
        for cible in (second, court):
            assert len(codes[cible]) == 4
            assert codes[cible] != "efb"
        assert inactif not in codes
    finally:
        executeur = MigrationExecutor(connection)
        executeur.migrate(executeur.loader.graph.leaf_nodes())
