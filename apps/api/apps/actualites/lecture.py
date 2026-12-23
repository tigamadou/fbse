"""Lecture publique des articles : langue servie, temps de lecture, liste, articles liés et état."""

from django.utils import timezone

from apps.actualites.models import Article
from apps.liens.services import Absent
from apps.noyau.traduction import Langue, langue_servie

CHAMPS_TRADUITS = ["titre", "chapo", "corps", "description_photo", "legende"]


def langue_article(article: Article, demandee: Langue) -> Langue:
    """« en » seulement si l'article est entièrement traduit."""
    return langue_servie(article, CHAMPS_TRADUITS, demandee)


def etat_de(article: Article) -> Article | Absent:
    """L'article s'il est visible ; « supprimé » s'il l'a été puis retiré ; sinon rien qui dise qu'il existe."""
    if article.publie_le is None or article.publie_le > timezone.now():
        return Absent.INTROUVABLE
    if article.etat == Article.Etat.PUBLIE:
        return article
    return Absent.SUPPRIME if article.etat == Article.Etat.RETIRE else Absent.INTROUVABLE
