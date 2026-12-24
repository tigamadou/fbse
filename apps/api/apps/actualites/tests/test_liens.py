from datetime import timedelta
from typing import Any

import pytest
from django.test import Client
from django.utils import timezone

from apps.actualites.liens import trouver
from apps.actualites.models import Article
from apps.actualites.services import publier, retirer
from apps.actualites.tests.fabriques import creer_article, paragraphe
from apps.liens.contrat import Indisponible
from apps.liens.models import Lien

pytestmark = pytest.mark.django_db

TRADUIT: dict[str, Any] = {"titre_en": "The final", "chapo_en": "Standfirst", "corps_en": [paragraphe("Text.")]}


def publie(le_dans: int = -1, **champs: Any) -> Article:
    article = creer_article(etat=Article.Etat.BROUILLON, publie_le=None, titre_fr="La finale", **champs)
    return publier(article, le=timezone.now() + timedelta(days=le_dans), code="sel-tk")


def codes(article: Article) -> list[str]:
    return [lien.code for lien in Lien.objects.filter(prefixe="a", cible=str(article.pk))]


def test_lien_publie_redirige(client: Client) -> None:
    article = publie()

    assert len(codes(article)) == 2
    for code in codes(article):
        reponse = client.get(f"/api/v1/liens/a/{code}/aller")
        assert (reponse.status_code, reponse["Location"]) == (302, f"/actualites/{article.slug}")


def test_lien_retire_410(client: Client) -> None:
    retirer(publie())

    assert client.get("/api/v1/liens/a/sel-tk/aller").status_code == 410


def test_lien_futur_404(client: Client) -> None:
    publie(le_dans=1)

    assert client.get("/api/v1/liens/a/sel-tk/aller").status_code == 404


def test_lien_retire_avant_sa_date_404(client: Client) -> None:
    retirer(publie(le_dans=1))

    assert client.get("/api/v1/liens/a/sel-tk/aller").status_code == 404


@pytest.mark.parametrize(
    ("champs", "titre", "surtitre", "langue"),
    [
        (TRADUIT, "The final", "National team", "en"),
        ({"titre_en": "The final"}, "La finale", "Sélection nationale", "fr"),
    ],
)
def test_titre_selon_la_traduction(
    client: Client, champs: dict[str, Any], titre: str, surtitre: str, langue: str
) -> None:
    publie(categorie="selection", **champs)

    reponse = client.get("/api/v1/liens/a/sel-tk?langue=en").json()

    assert (reponse["titre"], reponse["surtitre"], reponse["langue"]) == (titre, surtitre, langue)


@pytest.mark.parametrize(
    ("categorie", "fr", "en"),
    [
        ("competition", "Compétition", "Competition"),
        ("institution", "Institution", "Institution"),
        ("selection", "Sélection nationale", "National team"),
        ("communaute", "Communauté", "Community"),
    ],
)
def test_surtitre_de_chaque_categorie(client: Client, categorie: str, fr: str, en: str) -> None:
    publie(categorie=categorie, **TRADUIT)

    assert client.get("/api/v1/liens/a/sel-tk").json()["surtitre"] == fr
    assert client.get("/api/v1/liens/a/sel-tk?langue=en").json()["surtitre"] == en


@pytest.mark.parametrize("cible", ["x", "²", "-1", "999999999", "9" * 30])
def test_cible_illisible_supprimee(cible: str) -> None:
    assert trouver(cible) is Indisponible.SUPPRIME
