import pytest
from django.test import Client
from django.utils import timezone

from apps.actualites import demo
from apps.actualites.blocs import valider_blocs
from apps.actualites.lecture import code_courant, lister
from apps.actualites.models import Article
from apps.liens.models import Lien

pytestmark = pytest.mark.django_db

SLUG_30A = "la-selection-tekken-devoilee-pour-les-championnats-dafrique"


def article_30a() -> Article:
    return Article.objects.get(slug=SLUG_30A)


def test_charger_sur_base_vide() -> None:
    demo.charger()

    visibles = Article.objects.visibles()
    assert Article.objects.count() == 24
    assert visibles.count() == 21
    assert visibles.filter(vedette=True).count() == 6
    assert list(Article.objects.filter(etat="brouillon").values_list("slug", flat=True)) == [
        "projet-de-calendrier-2027"
    ]
    futurs = Article.objects.filter(publie_le__gt=timezone.now())
    assert list(futurs.values_list("slug", flat=True)) == ["finale-nationale-le-programme"]
    assert list(Article.objects.filter(etat="retire").values_list("slug", flat=True)) == ["ancien-appel-aux-benevoles"]
    assert visibles.filter(image=None).exists()
    assert list(visibles.filter(titre_en="").values_list("slug", flat=True)) == [
        "ligue-du-littoral-la-sixieme-journee-en-resume"
    ]
    tournoi = article_30a().tournoi
    assert tournoi is not None
    assert tournoi.slug == "open-national-tekken-8-etape-3"


def test_charger_deux_fois() -> None:
    demo.charger()
    avant = (Article.objects.count(), sorted(Lien.objects.values_list("cible", "code")))

    demo.charger()

    assert (Article.objects.count(), sorted(Lien.objects.values_list("cible", "code"))) == avant


def test_article_complet() -> None:
    demo.charger()
    article = article_30a()

    types = {bloc["type"] for bloc in article.corps_fr}
    assert types == {"paragraphe", "intertitre", "citation", "liste", "tableau", "image"}
    segments = [s for bloc in article.corps_fr if bloc["type"] == "paragraphe" for s in bloc["texte"]]
    assert any(s.get("gras") for s in segments)
    assert any(s.get("italique") for s in segments)
    assert any(s.get("lien") == "/actualites" for s in segments)
    assert code_courant(article) == "sel-tk"
    for enregistre in Article.objects.all():
        assert valider_blocs(enregistre.corps_fr, "fr") == enregistre.corps_fr
        assert valider_blocs(enregistre.corps_en, "en") == enregistre.corps_en


def test_grande_image_est_l_article_30a() -> None:
    demo.charger()

    assert lister("", "", "1", "fr").vedette == article_30a()


def test_liste_et_detail_repondent(client: Client) -> None:
    demo.charger()

    for article in Article.objects.visibles():
        for langue in ("fr", "en"):
            reponse = client.get(f"/api/v1/actualites/{article.slug}?langue={langue}")
            assert reponse.status_code == 200
    for langue in ("fr", "en"):
        assert client.get(f"/api/v1/actualites?langue={langue}").json()["total"] == 20
