"""Lecture publique des articles : langue servie, temps de lecture, liste, articles liés et état."""

import re
from dataclasses import dataclass
from math import ceil

from django.db.models import Case, Q, Value, When
from django.utils import timezone

from apps.actualites.blocs import textes
from apps.actualites.liens import PREFIXE
from apps.actualites.models import Article
from apps.liens.models import Lien
from apps.liens.services import Absent
from apps.noyau.traduction import Langue, langue_servie, traduit

CHAMPS_TRADUITS = ["titre", "chapo", "corps", "description_photo", "legende"]
MOTS_PAR_MINUTE = 200
PAR_PAGE = 6
NOMBRE_LIES = 3
RECHERCHE_MAX = 100


@dataclass(frozen=True)
class Page:
    vedette: Article | None
    articles: list[Article]
    page: int
    # La vedette n'est pas comptée
    total: int
    par_page: int = PAR_PAGE


def langue_article(article: Article, demandee: Langue) -> Langue:
    """« en » seulement si l'article est entièrement traduit."""
    return langue_servie(article, CHAMPS_TRADUITS, demandee)


def traduit_en() -> Q:
    """La règle de `langue_article`, pour la base."""
    regle = Q()
    for champ in CHAMPS_TRADUITS:
        vide: str | list[object] = [] if champ == "corps" else ""
        regle &= ~Q(**{f"{champ}_en": vide}) | Q(**{f"{champ}_fr": vide})
    return regle


def minutes(article: Article, servie: Langue) -> int:
    """Temps de lecture du chapô et du corps, légendes d'images exceptées."""
    morceaux = [traduit(article, "chapo", servie), *textes(getattr(article, f"corps_{servie}"))]
    mots = sum(len(morceau.split()) for morceau in morceaux)
    return max(1, ceil(mots / MOTS_PAR_MINUTE))


def _contient(mot: str, langue: Langue) -> Q:
    return Q(**{f"titre_{langue}__unaccent__icontains": mot}) | Q(**{f"chapo_{langue}__unaccent__icontains": mot})


def _recherche(mot: str, langue: Langue) -> Q:
    """Dans le titre ou le chapô de la langue dans laquelle chaque article est servi."""
    if langue == "fr":
        return _contient(mot, "fr")
    return (traduit_en() & _contient(mot, "en")) | (~traduit_en() & _contient(mot, "fr"))


def _numero(page: str) -> int:
    chiffres = page.lstrip("0") if re.fullmatch("[0-9]+", page) else ""
    # Tronqué : int() refuse les nombres démesurés, et la dernière page borne de toute façon
    return int(chiffres[:18] or 1)


def lister(categorie: str, q: str, page: str, langue: Langue) -> Page:
    """Page de la liste. Aucune valeur n'est refusée : chacune est ramenée à une valeur valable."""
    articles = Article.objects.visibles().select_related("image")
    mots = q.replace("\x00", "")[:RECHERCHE_MAX].split()
    filtre = categorie in Article.Categorie.values
    if filtre:
        articles = articles.filter(categorie=categorie)
    for mot in mots:
        articles = articles.filter(_recherche(mot, langue))

    vedette = None
    if not filtre and not mots:
        vedette = articles.filter(vedette=True).first()
        if vedette is not None:
            articles = articles.exclude(pk=vedette.pk)

    total = articles.count()
    numero = min(_numero(page), max(1, ceil(total / PAR_PAGE)))
    debut = (numero - 1) * PAR_PAGE
    return Page(vedette if numero == 1 else None, list(articles[debut : debut + PAR_PAGE]), numero, total)


def lies(article: Article) -> list[Article]:
    """Articles visibles proposés après celui-ci : même catégorie d'abord, puis les plus récents."""
    autre_categorie = Case(When(categorie=article.categorie, then=Value(0)), default=Value(1))
    autres = Article.objects.visibles().exclude(pk=article.pk).select_related("image")
    return list(autres.order_by(autre_categorie, "-publie_le", "-pk")[:NOMBRE_LIES])


def etat_de(article: Article) -> Article | Absent:
    """L'article s'il est visible ; « supprimé » s'il l'a été puis retiré ; sinon rien qui dise qu'il existe."""
    if article.publie_le is None or article.publie_le > timezone.now():
        return Absent.INTROUVABLE
    if article.etat == Article.Etat.PUBLIE:
        return article
    return Absent.SUPPRIME if article.etat == Article.Etat.RETIRE else Absent.INTROUVABLE


def etat_public(slug: str) -> Article | Absent:
    articles = Article.objects.select_related("image", "tournoi__lieu_accueil").prefetch_related(
        "tournoi__liaisons__jeu"
    )
    article = articles.filter(slug=slug).first()
    return Absent.INTROUVABLE if article is None else etat_de(article)


def code_courant(article: Article) -> str:
    """Code du lien court montré par le site : le plus récent ; vide s'il n'y en a aucun."""
    liens = Lien.objects.filter(prefixe=PREFIXE, cible=str(article.pk)).order_by("-cree_le", "-pk")
    return liens.values_list("code", flat=True).first() or ""
