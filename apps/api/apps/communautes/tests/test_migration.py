"""Reprise des communautés d'avant : un jeu en liste, un département d'après la ville (spec 3c, § 6)."""

from collections.abc import Iterator
from typing import Any

import pytest
from django.db import connection
from django.db.migrations.executor import MigrationExecutor

from apps.communautes.models import Communaute, JeuDeLaCommunaute
from apps.communautes.tests.fabriques import creer_communaute, creer_lien_de_jonction
from apps.images.demo import photo_demo
from apps.jeux.tests.fabriques import creer_jeu

pytestmark = pytest.mark.django_db(transaction=True)

AVANT = ("communautes", "0001_initial")


def migrer_aux_feuilles() -> Any:
    executeur = MigrationExecutor(connection)
    feuilles = executeur.loader.graph.leaf_nodes()
    executeur.migrate(feuilles)
    return MigrationExecutor(connection).loader.project_state(feuilles).apps


@pytest.fixture
def anciennes() -> Iterator[Any]:
    """Le modèle « Communaute » d'avant ; la base est rendue vide et à jour."""
    try:
        executeur = MigrationExecutor(connection)
        executeur.migrate([AVANT])
        # Avec la feuille des jeux : sans elle, les jeux créés manquent de colonnes
        noeuds = [AVANT, *executeur.loader.graph.leaf_nodes("jeux")]
        yield executeur.loader.project_state(noeuds).apps.get_model("communautes", "Communaute")
    finally:
        # Vidées avant de remonter : une ville inconnue arrêterait la migration
        executeur = MigrationExecutor(connection)
        appliquees = [noeud for noeud in executeur.loader.applied_migrations if noeud[0] == "communautes"]
        dernier = max(appliquees)
        etat = executeur.loader.project_state([dernier, *executeur.loader.graph.leaf_nodes("jeux")]).apps
        etat.get_model("communautes", "Communaute").objects.all().delete()
        migrer_aux_feuilles()


def ancienne(modele: Any, slug: str, ville: str, **champs: Any) -> Any:
    valeurs = {"nom": slug, "sigle": "C", "slug": slug, "ville": ville, "jeu_id": creer_jeu().pk}
    return modele.objects.create(**(valeurs | champs))


def test_les_lignes_gardent_leur_jeu_et_recoivent_leur_departement(anciennes: Any) -> None:
    image = photo_demo(1)
    attendus = {
        "Cotonou": "littoral",
        "Parakou": "borgou",
        "Abomey": "zou",
        "Porto-Novo": "oueme",
        " Cotonou ": "littoral",
        "": "",
    }
    avant = [
        ancienne(anciennes, f"c{rang}", ville, membres=rang, plateformes=["WhatsApp"], image_id=image.pk)
        for rang, ville in enumerate(attendus)
    ]

    migrer_aux_feuilles()

    for ligne, (ville, departement) in zip(avant, attendus.items(), strict=True):
        reprise = Communaute.objects.get(pk=ligne.pk)
        assert (reprise.nom, reprise.membres, reprise.image) == (ligne.nom, ligne.membres, image)
        assert (reprise.ville, reprise.departement) == (ville.strip(), departement)
        assert [(liste.jeu_id, liste.ordre) for liste in reprise.jeux.all()] == [(ligne.jeu_id, 0)]
        assert (reprise.publiee, reprise.type) == (True, "joueurs")
        assert not reprise.liens.exists()


def test_une_ville_inconnue_arrete_la_migration_et_se_nomme(anciennes: Any) -> None:
    ancienne(anciennes, "connue", "Cotonou")
    ancienne(anciennes, "du-nord", "Djougou")
    ancienne(anciennes, "du-sud", "Bohicon")

    with pytest.raises(RuntimeError) as arret:
        migrer_aux_feuilles()

    assert str(arret.value) == (
        "Communautés sans département connu : du-nord (Djougou), du-sud (Bohicon). "
        "Corriger la ville ou supprimer la ligne, puis relancer la migration."
    )
    assert not JeuDeLaCommunaute.objects.exists()

    executeur = MigrationExecutor(connection)
    etat = executeur.loader.project_state([("communautes", "0002_enrichie")]).apps
    etat.get_model("communautes", "Communaute").objects.exclude(slug="connue").delete()
    migrer_aux_feuilles()

    assert list(Communaute.objects.values_list("slug", "departement")) == [("connue", "littoral")]


def test_le_retour_arriere_rend_a_chaque_ligne_son_premier_jeu(anciennes: Any) -> None:
    migrer_aux_feuilles()
    premier, second = creer_jeu(), creer_jeu()
    nationale = creer_communaute(jeux=[second, premier], ville="", departement="")
    locale = creer_communaute(jeu=premier)
    creer_lien_de_jonction(locale)

    MigrationExecutor(connection).migrate([AVANT])

    with connection.cursor() as curseur:
        curseur.execute("SELECT id, jeu_id, ville FROM communautes_communaute ORDER BY id")
        assert curseur.fetchall() == [(nationale.pk, second.pk, ""), (locale.pk, premier.pk, "Cotonou")]
        colonnes = connection.introspection.get_table_description(curseur, "communautes_communaute")
    assert not {colonne.name: colonne.null_ok for colonne in colonnes}["jeu_id"]


def releve() -> dict[str, tuple[Any, ...]]:
    return {
        communaute.slug: (
            communaute.ville,
            communaute.departement,
            communaute.publiee,
            communaute.type,
            [(liste.jeu_id, liste.ordre) for liste in communaute.jeux.all()],
            [(lien.service, lien.adresse, lien.controle_le) for lien in communaute.liens.all()],
        )
        for communaute in Communaute.objects.all()
    }


def test_un_aller_retour_sur_une_table_remplie_remonte_a_la_tete(anciennes: Any) -> None:
    migrer_aux_feuilles()
    premier, second = creer_jeu(), creer_jeu()
    creer_communaute(slug="nationale", jeux=[second, premier], ville="", departement="")
    # Hors des quatre villes reprises : son département ne se déduit pas
    ailleurs = creer_communaute(
        slug="ailleurs", jeu=premier, ville="Ouidah", departement="atlantique", publiee=False, type="feminine"
    )
    creer_lien_de_jonction(ailleurs)
    # Sans jeu : le service l'interdit, la remontée ne doit pourtant pas s'y arrêter
    creer_communaute(slug="sans-jeu", jeux=[])
    avant = releve()

    for cible in ("0003_reprendre_les_communautes", "0002_enrichie"):
        MigrationExecutor(connection).migrate([("communautes", cible)])
        migrer_aux_feuilles()

        assert releve() == avant

    Communaute.objects.filter(slug="sans-jeu").delete()
    MigrationExecutor(connection).migrate([AVANT])

    with pytest.raises(RuntimeError, match=r"ailleurs \(Ouidah\)"):
        migrer_aux_feuilles()

    etat = MigrationExecutor(connection).loader.project_state([("communautes", "0002_enrichie")]).apps
    etat.get_model("communautes", "Communaute").objects.filter(slug="ailleurs").update(departement="atlantique")
    migrer_aux_feuilles()

    # Ce que le schéma d'avant ne porte pas est perdu, la dépublication comprise
    assert releve() == {
        "nationale": ("", "", True, "joueurs", [(second.pk, 0)], []),
        "ailleurs": ("Ouidah", "atlantique", True, "joueurs", [(premier.pk, 0)], []),
    }
