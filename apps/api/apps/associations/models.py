from django.db import models

from apps.federation.models import Departement


class Association(models.Model):
    nom = models.CharField("nom", max_length=120)
    sigle = models.CharField("sigle", max_length=8)
    slug = models.SlugField("identifiant d'adresse", max_length=120, unique=True)
    ville = models.CharField("ville", max_length=60)
    image = models.ForeignKey(
        "images.Image", verbose_name="logo", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    publiee = models.BooleanField("publiée", default=True)
    departement = models.CharField("département", max_length=10, choices=Departement)
    presentation_fr = models.CharField("présentation", max_length=600, blank=True)
    presentation_en = models.CharField("présentation (anglais)", max_length=600, blank=True)
    telephone = models.CharField("téléphone", max_length=30, blank=True)
    courriel = models.EmailField("e-mail", blank=True)
    site = models.URLField("site web", max_length=200, blank=True)

    class Meta:
        verbose_name = "association"
        ordering = ["nom", "slug"]
        constraints = [
            models.CheckConstraint(condition=~models.Q(nom=""), name="associations_nom_rempli"),
            models.CheckConstraint(condition=~models.Q(sigle=""), name="associations_sigle_rempli"),
            models.CheckConstraint(condition=~models.Q(slug=""), name="associations_slug_rempli"),
            models.CheckConstraint(
                condition=models.Q(departement__in=Departement.values), name="associations_departement_connu"
            ),
            models.CheckConstraint(
                condition=models.Q(site="") | models.Q(site__regex=r"^https?://"), name="associations_site_web"
            ),
        ]

    def __str__(self) -> str:
        return self.nom
