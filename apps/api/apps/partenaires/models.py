from django.db import models


class Partenaire(models.Model):
    nom = models.CharField("nom", max_length=80, unique=True)
    lien = models.URLField("lien", max_length=200, blank=True)  # vide : pas de lien
    ordre = models.PositiveSmallIntegerField("ordre d'affichage", default=0)
    image = models.ForeignKey(
        "images.Image", verbose_name="logo", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )

    class Meta:
        verbose_name = "partenaire"
        ordering = ["ordre", "nom"]
        constraints = [
            models.CheckConstraint(condition=~models.Q(nom=""), name="partenaires_nom_rempli"),
            # Seul un lien web s'affiche : ni « javascript: » ni chemin relatif
            models.CheckConstraint(
                condition=models.Q(lien="") | models.Q(lien__regex=r"^https?://"), name="partenaires_lien_web"
            ),
        ]

    def __str__(self) -> str:
        return self.nom
