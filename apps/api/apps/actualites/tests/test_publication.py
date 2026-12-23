from datetime import timedelta

import pytest
from django.utils import timezone

from apps.actualites.blocs import ArticleRefuse
from apps.actualites.models import Article
from apps.actualites.services import publier, retirer
from apps.actualites.tests.fabriques import creer_article
from apps.liens.models import Lien
from apps.liens.services import CodeDejaPris, CodeInvalide, creer_lien

pytestmark = pytest.mark.django_db


def brouillon() -> Article:
    return creer_article(etat=Article.Etat.BROUILLON, publie_le=None)


def codes(article: Article) -> list[str]:
    liens = Lien.objects.filter(prefixe="a", cible=str(article.pk)).order_by("cree_le", "pk")
    return [lien.code for lien in liens]


def test_publier_date_et_tire_un_code() -> None:
    article = publier(brouillon())

    article.refresh_from_db()
    assert article.etat == "publie"
    assert article.publie_le is not None
    assert timezone.now() - article.publie_le < timedelta(minutes=1)
    assert [len(code) for code in codes(article)] == [4]


def test_publier_deux_fois_ne_change_ni_date_ni_code() -> None:
    article = publier(brouillon())
    avant = (article.publie_le, codes(article))

    publier(article)

    article.refresh_from_db()
    assert (article.publie_le, codes(article)) == avant


def test_publier_avec_un_code_choisi() -> None:
    article = publier(brouillon(), code="sel-tk")

    assert len(codes(article)) == 2
    assert codes(article)[-1] == "sel-tk"


@pytest.mark.parametrize(("code", "erreur"), [("sel-tk", CodeDejaPris), ("a", CodeInvalide)])
def test_code_refuse_ne_publie_pas(code: str, erreur: type[Exception]) -> None:
    creer_lien("a", "999999", "sel-tk")
    article = brouillon()

    with pytest.raises(erreur):
        publier(article, code=code)

    assert (article.etat, article.publie_le) == ("brouillon", None)
    article.refresh_from_db()
    assert (article.etat, article.publie_le) == ("brouillon", None)
    assert codes(article) == []


def test_publier_dans_le_futur() -> None:
    le = timezone.now() + timedelta(days=3)

    article = publier(brouillon(), le=le)

    assert article.publie_le == le
    assert list(Article.objects.visibles()) == []


def test_retirer() -> None:
    article = publier(brouillon())
    le = article.publie_le

    retirer(article)

    article.refresh_from_db()
    assert (article.etat, article.publie_le) == ("retire", le)


def test_retirer_avant_sa_date_oublie_la_date() -> None:
    """Jamais visible : il ne doit pas répondre « supprimé » une fois la date prévue passée."""
    article = publier(brouillon(), le=timezone.now() + timedelta(days=3))

    retirer(article)

    article.refresh_from_db()
    assert (article.etat, article.publie_le) == ("retire", None)


@pytest.mark.parametrize("etat", [Article.Etat.BROUILLON, Article.Etat.RETIRE])
def test_retirer_un_article_non_publie_refuse(etat: str) -> None:
    article = creer_article(etat=etat)

    with pytest.raises(ArticleRefuse):
        retirer(article)

    article.refresh_from_db()
    assert article.etat == etat
