"""Choix des objets de chaque section de l'accueil. La langue n'intervient pas dans le choix."""

from dataclasses import dataclass

from apps.actualites.models import Article

CARROUSEL = 5
ACTUALITES = 6


@dataclass(frozen=True, kw_only=True)
class Accueil:
    carrousel: list[Article]
    actualites: list[Article]


def composer() -> Accueil:
    articles = Article.objects.visibles().select_related("image")
    carrousel = list(articles.filter(vedette=True)[:CARROUSEL])
    # Seul ce que le carrousel montre est écarté : une vedette de trop reste dans les actualités
    actualites = list(articles.exclude(pk__in=[article.pk for article in carrousel])[:ACTUALITES])
    return Accueil(carrousel=carrousel, actualites=actualites)
