"""Reprise des lieux d'avant : le rattachement l'emporte, « En ligne » devient un champ."""

from collections.abc import Iterator
from datetime import date
from typing import Any

import pytest
from django.db import connection
from django.db.migrations.executor import MigrationExecutor

from apps.jeux.tests.fabriques import creer_jeu
from apps.lieux.tests.fabriques import creer_lieu
from apps.tournois.models import Tournoi

pytestmark = pytest.mark.django_db(transaction=True)

AVANT = ("tournois", "0002_rattachements")
SCHEMA_ENRICHI = ("tournois", "0003_enrichi")


def migrer_aux_feuilles() -> None:
    executeur = MigrationExecutor(connection)
    executeur.migrate(executeur.loader.graph.leaf_nodes())


def modele(cible: tuple[str, str], nom: str = "Tournoi") -> Any:
    executeur = MigrationExecutor(connection)
    # Avec les feuilles des jeux et des lieux : sans elles, les lignes créées manquent de colonnes
    noeuds = [cible, *executeur.loader.graph.leaf_nodes("jeux"), *executeur.loader.graph.leaf_nodes("lieux")]
    return executeur.loader.project_state(noeuds).apps.get_model("tournois", nom)


@pytest.fixture
def avant() -> Iterator[Any]:
    """Le modèle « Tournoi » d'avant ; la base est rendue vide et à jour."""
    try:
        MigrationExecutor(connection).migrate([AVANT])
        yield modele(AVANT)
    finally:
        # Vidée avant de remonter : une ligne sans lieu arrêterait la migration
        executeur = MigrationExecutor(connection)
        dernier = max(noeud for noeud in executeur.loader.applied_migrations if noeud[0] == "tournois")
        modele(dernier).objects.all().delete()
        migrer_aux_feuilles()


def ancien(tournois: Any, slug: str, lieu_fr: str, **champs: Any) -> Any:
    jour = date(2027, 3, 6)
    valeurs: dict[str, Any] = {"nom_fr": slug, "slug": slug, "debut": jour, "fin": jour, "lieu_fr": lieu_fr}
    tournoi = tournois.objects.create(**(valeurs | champs))
    modele(AVANT, "TournoiJeu").objects.create(tournoi_id=tournoi.pk, jeu_id=creer_jeu().pk, ordre=1)
    return tournoi


def test_les_lignes_sont_reprises_sans_perte(avant: Any) -> None:
    lieu = creer_lieu()
    lignes = [
        ancien(avant, "rattache", "Palais, Cotonou", lieu_en="Palace, Cotonou", lieu_accueil_id=lieu.pk),
        ancien(avant, "en-ligne", "En ligne", lieu_en="Online"),
        ancien(avant, "en-ligne-espaces", "  en ligne "),
        ancien(avant, "rattache-en-ligne", "En ligne", lieu_accueil_id=lieu.pk),
        ancien(avant, "libre", "Salle des fêtes", lieu_en="Village hall"),
    ]
    epreuves = sorted(modele(AVANT, "TournoiJeu").objects.values_list("pk", "tournoi_id", "jeu_id", "ordre"))

    migrer_aux_feuilles()

    reprises = {t.slug: t for t in Tournoi.objects.all()}
    assert sorted(t.pk for t in reprises.values()) == sorted(ligne.pk for ligne in lignes)
    assert {slug: (t.en_ligne, t.lieu_fr, t.lieu_en, t.lieu_accueil_id) for slug, t in reprises.items()} == {
        "rattache": (False, "", "", lieu.pk),
        "en-ligne": (True, "", "", None),
        "en-ligne-espaces": (True, "", "", None),
        "rattache-en-ligne": (False, "", "", lieu.pk),
        "libre": (False, "Salle des fêtes", "Village hall", None),
    }
    liaisons = [liaison for t in reprises.values() for liaison in t.liaisons.all()]
    assert sorted((e.pk, e.tournoi_id, e.jeu_id, e.ordre) for e in liaisons) == epreuves
    assert {e.participants for e in liaisons} == {"joueurs"}


def test_une_ligne_sans_lieu_arrete_la_migration_et_se_nomme(avant: Any) -> None:
    ancien(avant, "bien-situe", "Cotonou")
    ancien(avant, "vide", "")
    ancien(avant, "espaces", "   ")

    with pytest.raises(RuntimeError) as arret:
        migrer_aux_feuilles()

    assert str(arret.value) == "Tournois sans lieu : espaces, vide. Saisir un lieu puis relancer la migration."

    modele(SCHEMA_ENRICHI).objects.exclude(slug="bien-situe").update(lieu_fr="Parakou")
    migrer_aux_feuilles()

    assert Tournoi.objects.count() == 3


def releve_des_lieux(tournois: Any) -> dict[str, tuple[Any, ...]]:
    champs = ("slug", "pk", "en_ligne", "lieu_accueil_id", "lieu_fr", "lieu_en")
    return {slug: tuple(reste) for slug, *reste in tournois.objects.values_list(*champs)}


def test_un_aller_retour_garde_les_lieux(avant: Any) -> None:
    lieu = creer_lieu(nom="Palais", ville="Cotonou")
    long = creer_lieu(nom="n" * 80, ville="v" * 60)
    ancien(avant, "rattache", "Palais, Cotonou", lieu_accueil_id=lieu.pk)
    ancien(avant, "rattache-long", "Ancien texte", lieu_accueil_id=long.pk)
    ancien(avant, "en-ligne", "En ligne")
    ancien(avant, "libre", "Salle des fêtes", lieu_en="Village hall")
    migrer_aux_feuilles()
    premier_aller = releve_des_lieux(Tournoi)

    MigrationExecutor(connection).migrate([AVANT])

    textes = {slug: (fr, en) for slug, fr, en in modele(AVANT).objects.values_list("slug", "lieu_fr", "lieu_en")}
    # Nom et ville dépassent ensemble la colonne : le texte est coupé
    coupe = f"{'n' * 80}, {'v' * 38}"
    assert textes == {
        "rattache": ("Palais, Cotonou", "Palais, Cotonou"),
        "rattache-long": (coupe, coupe),
        "en-ligne": ("En ligne", "Online"),
        "libre": ("Salle des fêtes", "Village hall"),
    }

    migrer_aux_feuilles()

    assert releve_des_lieux(Tournoi) == premier_aller
