from datetime import timedelta

import pytest
from django.utils import timezone

from apps.actualites.models import Article
from apps.actualites.tests.fabriques import creer_article

pytestmark = pytest.mark.django_db


def test_visibles_ecarte_brouillon_futur_et_retire() -> None:
    publie = creer_article()
    creer_article(etat=Article.Etat.BROUILLON, publie_le=None)
    creer_article(publie_le=timezone.now() + timedelta(days=1))
    creer_article(etat=Article.Etat.RETIRE)

    assert list(Article.objects.visibles()) == [publie]


def test_visibles_classe_du_plus_recent_au_plus_ancien() -> None:
    maintenant = timezone.now()
    ancien = creer_article(publie_le=maintenant - timedelta(days=3))
    recent = creer_article(publie_le=maintenant - timedelta(days=1))
    milieu = creer_article(publie_le=maintenant - timedelta(days=2))

    assert list(Article.objects.visibles()) == [recent, milieu, ancien]


def test_date_atteinte_a_l_instant() -> None:
    article = creer_article(publie_le=timezone.now())

    assert list(Article.objects.visibles()) == [article]


def test_le_nom_d_un_article_est_son_titre() -> None:
    assert str(creer_article(titre_fr="La finale")) == "La finale"
