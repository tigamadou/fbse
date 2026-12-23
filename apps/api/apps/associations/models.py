from django.db import models


class Association(models.Model):
    nom = models.CharField("nom", max_length=120)
    sigle = models.CharField("sigle", max_length=8)
    slug = models.SlugField("identifiant d'adresse", max_length=120, unique=True)
    ville = models.CharField("ville", max_length=60)
    image = models.ForeignKey(
        "images.Image", verbose_name="logo", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )

    class Meta:
        verbose_name = "association"
        ordering = ["nom", "slug"]
        constraints = [
            models.CheckConstraint(condition=~models.Q(nom=""), name="associations_nom_rempli"),
            models.CheckConstraint(condition=~models.Q(sigle=""), name="associations_sigle_rempli"),
            models.CheckConstraint(condition=~models.Q(slug=""), name="associations_slug_rempli"),
        ]

    def __str__(self) -> str:
        return self.nom
