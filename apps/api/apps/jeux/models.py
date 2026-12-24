from django.db import models


class Jeu(models.Model):
    nom = models.CharField("nom", max_length=60)
    code = models.CharField("code", max_length=8, unique=True)
    slug = models.SlugField("identifiant d'adresse", max_length=60, unique=True)
    actif = models.BooleanField("actif", default=True)
    ordre = models.PositiveSmallIntegerField("ordre d'affichage", default=0)
    image = models.ForeignKey(
        "images.Image", verbose_name="image", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )

    class Meta:
        verbose_name = "jeu"
        verbose_name_plural = "jeux"
        ordering = ["ordre", "nom"]
        constraints = [
            models.CheckConstraint(condition=~models.Q(nom=""), name="jeux_nom_rempli"),
            models.CheckConstraint(condition=~models.Q(code=""), name="jeux_code_rempli"),
            models.CheckConstraint(condition=~models.Q(slug=""), name="jeux_slug_rempli"),
        ]

    def __str__(self) -> str:
        return self.nom
