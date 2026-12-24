from datetime import timedelta

import pytest
from django.test import Client
from django.utils import timezone

from apps.actualites.blocs import ArticleRefuse
from apps.actualites.models import Article
from apps.actualites.services import DonneesArticle, enregistrer_article, publier, retirer
from apps.actualites.tests.fabriques import creer_article, paragraphe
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


@pytest.mark.parametrize("deja_retire", [False, True], ids=["publie", "retire"])
def test_un_article_deja_visible_ne_se_reprogramme_pas(client: Client, deja_retire: bool) -> None:
    article = publier(brouillon(), code="sel-tk")
    if deja_retire:
        retirer(article)
    avant = (article.etat, article.publie_le, article.slug)

    with pytest.raises(ArticleRefuse):
        publier(article, le=timezone.now() + timedelta(days=2), code="autre")

    assert (article.etat, article.publie_le, article.slug) == avant
    article.refresh_from_db()
    assert (article.etat, article.publie_le, article.slug) == avant
    assert "autre" not in codes(article)

    # Retiré, il répond toujours « supprimé » partout, et son adresse ne bouge plus
    if not deja_retire:
        retirer(article)
    donnees = DonneesArticle(
        categorie=article.categorie, titre_fr="Autre titre", chapo_fr="Chapô", corps_fr=[paragraphe("x")]
    )
    assert enregistrer_article(donnees, article).slug == avant[2]
    for adresse in (f"actualites/{article.slug}", f"etats/actualites/{article.slug}", "liens/a/sel-tk/aller"):
        assert client.get(f"/api/v1/{adresse}").status_code == 410


def test_retire_avant_sa_date_le_slug_suit_de_nouveau_le_titre(client: Client) -> None:
    article = publier(brouillon(), le=timezone.now() + timedelta(days=3), code="sel-tk")
    retirer(article)
    ancien = article.slug
    donnees = DonneesArticle(
        categorie=article.categorie, titre_fr="Autre titre", chapo_fr="Chapô", corps_fr=[paragraphe("x")]
    )

    enregistrer_article(donnees, article)

    article.refresh_from_db()
    assert (ancien != "autre-titre", article.slug) == (True, "autre-titre")
    # Jamais vu : ni son ancienne adresse, ni la nouvelle, ni ses liens courts ne le disent supprimé
    adresses = [f"actualites/{slug}" for slug in (ancien, article.slug)]
    adresses += [f"liens/a/{code}/aller" for code in codes(article)]
    assert len(adresses) == 4
    assert [client.get(f"/api/v1/{adresse}").status_code for adresse in adresses] == [404] * 4


def test_un_article_programme_se_reprogramme() -> None:
    article = publier(brouillon(), le=timezone.now() + timedelta(days=2))
    le = timezone.now() + timedelta(days=5)

    publier(article, le=le)

    article.refresh_from_db()
    assert article.publie_le == le


def test_un_article_retire_se_republie_a_une_date_passee() -> None:
    article = retirer(publier(brouillon()))
    le = timezone.now() - timedelta(days=3)

    publier(article, le=le)

    article.refresh_from_db()
    assert (article.etat, article.publie_le) == ("publie", le)
