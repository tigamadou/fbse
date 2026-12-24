from typing import TypeAlias

from django.db import models


class NiveauPartenaire(models.TextChoices):
    """L'ordre de déclaration est l'ordre d'affichage."""

    INSTITUTIONS = "institutions", "Tutelle et institutions"
    FEDERATIONS = "federations", "Fédérations internationales"
    OFFICIELS = "officiels", "Partenaires officiels"
    LOCAUX = "locaux", "Partenaires locaux"


class Partenaire(models.Model):
    Niveau: TypeAlias = NiveauPartenaire  # noqa: UP040 (« type » ne donnerait pas accès aux valeurs)

    nom = models.CharField("nom", max_length=80, unique=True)
    niveau = models.CharField("niveau", max_length=12, choices=Niveau, default=Niveau.OFFICIELS)
    description_fr = models.CharField("description (français)", max_length=160, blank=True)
    description_en = models.CharField("description (anglais)", max_length=160, blank=True)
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
            models.CheckConstraint(
                condition=models.Q(niveau__in=NiveauPartenaire.values), name="partenaires_niveau_connu"
            ),
        ]

    def __str__(self) -> str:
        return self.nom
