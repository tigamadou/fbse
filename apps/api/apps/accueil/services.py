"""Choix des objets de chaque section de l'accueil. La langue n'intervient pas dans le choix."""

from dataclasses import dataclass

from django.db.models import Case, Prefetch, Value, When
from django.db.models.functions import Lower

from apps.actualites.models import Article
from apps.associations.lecture import publiees as associations_publiees
from apps.associations.models import Association
from apps.chiffres.lecture import valeurs
from apps.chiffres.models import ChiffreCle
from apps.communautes.lecture import liens_publies, publiees
from apps.communautes.models import Communaute, JeuDeLaCommunaute
from apps.jeux.models import Jeu
from apps.partenaires.models import Partenaire
from apps.tournois.lecture import ANNONCES
from apps.tournois.models import Tournoi

CARROUSEL = 5
ACTUALITES = 6
TOURNOIS = 6
COMMUNAUTES = 4
ASSOCIATIONS = 6


@dataclass(frozen=True, kw_only=True)
class Accueil:
    carrousel: list[Article]
    actualites: list[Article]
    chiffres: list[ChiffreCle]
    tournois: list[Tournoi]
    jeux: list[Jeu]
    communautes: list[Communaute]
    associations: list[Association]
    partenaires: list[Partenaire]


def _chiffres() -> list[ChiffreCle]:
    """Dans l'ordre des clés, les nuls omis ; non enregistrés."""
    connues = valeurs()
    return [ChiffreCle(cle=cle, valeur=connues[cle]) for cle in ChiffreCle.Cle.values if connues.get(cle)]


def _tournois() -> list[Tournoi]:
    en_cours_d_abord = Case(When(statut=Tournoi.Statut.EN_COURS, then=Value(0)), default=Value(1))
    annonces = Tournoi.objects.filter(statut__in=ANNONCES).select_related("image")
    # « premier_jeu » lit les liaisons, seules à garder l'ordre choisi
    annonces = annonces.prefetch_related("liaisons__jeu")
    return list(annonces.order_by(en_cours_d_abord, "debut", "pk")[:TOURNOIS])


def _communautes() -> list[Communaute]:
    jeux = Prefetch("jeux", queryset=JeuDeLaCommunaute.objects.select_related("jeu"))
    publiques = publiees().select_related("image").prefetch_related(jeux, liens_publies())
    return list(publiques.order_by("-membres", "nom", "pk")[:COMMUNAUTES])


def composer() -> Accueil:
    """Chaque relation lue par le sérialiseur est chargée ici : le nombre de requêtes ne dépend pas du volume.

    À lire dans un instantané.
    """
    articles = Article.objects.visibles().select_related("image")
    carrousel = list(articles.filter(vedette=True)[:CARROUSEL])
    # Seul ce que le carrousel montre est écarté : une vedette de trop reste dans les actualités
    actualites = list(articles.exclude(pk__in=[article.pk for article in carrousel])[:ACTUALITES])
    return Accueil(
        carrousel=carrousel,
        actualites=actualites,
        chiffres=_chiffres(),
        tournois=_tournois(),
        jeux=list(Jeu.objects.filter(actif=True).select_related("image").order_by("ordre", "nom", "pk")),
        communautes=_communautes(),
        associations=list(associations_publiees().select_related("image").order_by(Lower("nom"), "pk")[:ASSOCIATIONS]),
        partenaires=list(Partenaire.objects.select_related("image").order_by("ordre", "nom", "pk")),
    )
