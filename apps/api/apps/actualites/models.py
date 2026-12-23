from typing import Self, TypeAlias

from django.db import models
from django.utils import timezone

SIGNATURE = "Service communication FBSE"


class CategorieArticle(models.TextChoices):
    COMPETITION = "competition", "Compétition"
    INSTITUTION = "institution", "Institution"
    SELECTION = "selection", "Sélection nationale"
    COMMUNAUTE = "communaute", "Communauté"


class EtatArticle(models.TextChoices):
    BROUILLON = "brouillon", "Brouillon"
    PUBLIE = "publie", "Publié"
    RETIRE = "retire", "Retiré"


class ArticleQuerySet(models.QuerySet["Article"]):
    def visibles(self) -> Self:
        """Les seuls articles que le public voit : publiés et date atteinte, les plus récents d'abord."""
        return self.filter(etat=EtatArticle.PUBLIE, publie_le__lte=timezone.now()).order_by("-publie_le", "-pk")


class Article(models.Model):
    Categorie: TypeAlias = CategorieArticle  # noqa: UP040 (« type » ne donnerait pas accès aux valeurs)
    Etat: TypeAlias = EtatArticle  # noqa: UP040

    categorie = models.CharField("catégorie", max_length=12, choices=Categorie)
    titre_fr = models.CharField("titre (français)", max_length=120)
    titre_en = models.CharField("titre (anglais)", max_length=120, blank=True)
    chapo_fr = models.CharField("chapô (français)", max_length=300)
    chapo_en = models.CharField("chapô (anglais)", max_length=300, blank=True)
    # Listes de blocs, validées par « blocs.valider_blocs » avant tout enregistrement
    corps_fr = models.JSONField("corps (français)", default=list)
    corps_en = models.JSONField("corps (anglais)", default=list, blank=True)
    image = models.ForeignKey(
        "images.Image", verbose_name="photo", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    description_photo_fr = models.CharField("description de la photo (français)", max_length=300, blank=True)
    description_photo_en = models.CharField("description de la photo (anglais)", max_length=300, blank=True)
    legende_fr = models.CharField("légende (français)", max_length=300, blank=True)
    legende_en = models.CharField("légende (anglais)", max_length=300, blank=True)
    credit = models.CharField("crédit", max_length=120, blank=True)
    signature = models.CharField("signature", max_length=120, default=SIGNATURE)
    etat = models.CharField("état", max_length=9, choices=Etat, default=Etat.BROUILLON)
    publie_le = models.DateTimeField("date de publication", null=True, blank=True)
    vedette = models.BooleanField("en vedette", default=False)
    tournoi = models.ForeignKey(
        "tournois.Tournoi",
        verbose_name="tournoi lié",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+",
    )
    slug = models.SlugField("identifiant d'adresse", max_length=140, unique=True)

    objects = ArticleQuerySet.as_manager()

    class Meta:
        verbose_name = "article"

    def __str__(self) -> str:
        return self.titre_fr
