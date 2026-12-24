from django.db import models


class Joueur(models.Model):
    """Modèle minimal, que les profils enrichiront. Ni nom civil ni date de naissance."""

    pseudo = models.CharField("pseudo", max_length=40)
    slug = models.SlugField("identifiant d'adresse", max_length=60, unique=True)
    image = models.ForeignKey(
        "images.Image", verbose_name="photo", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    # Marqueur interne, jamais publié ; dans le doute, un joueur est mineur
    mineur = models.BooleanField("mineur", default=True)

    class Meta:
        verbose_name = "joueur"

    def __str__(self) -> str:
        return self.pseudo
