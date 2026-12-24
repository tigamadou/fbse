from typing import TypeAlias

from django.db import models
from django.db.models.lookups import Exact


class PlateformeCommunaute(models.TextChoices):
    WHATSAPP = "WhatsApp", "WhatsApp"
    DISCORD = "Discord", "Discord"
    TELEGRAM = "Telegram", "Telegram"
    TIKTOK = "TikTok", "TikTok"


class Communaute(models.Model):
    # Hors de la classe pour que « Meta » puisse le lire
    Plateforme: TypeAlias = PlateformeCommunaute  # noqa: UP040 (« type » ne donnerait pas accès aux valeurs)

    nom = models.CharField("nom", max_length=80)
    sigle = models.CharField("sigle", max_length=6)
    slug = models.SlugField("identifiant d'adresse", max_length=80, unique=True)
    jeu = models.ForeignKey("jeux.Jeu", verbose_name="jeu", on_delete=models.PROTECT, related_name="communautes")
    ville = models.CharField("ville", max_length=60)
    membres = models.PositiveIntegerField("membres", default=0)
    # Pas d'ArrayField : il demanderait django.contrib.postgres
    plateformes = models.JSONField("plateformes", default=list, blank=True)
    image = models.ForeignKey(
        "images.Image", verbose_name="image", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )

    class Meta:
        verbose_name = "communauté"
        ordering = ["-membres", "nom"]
        constraints = [
            models.CheckConstraint(condition=~models.Q(nom=""), name="communautes_nom_rempli"),
            models.CheckConstraint(condition=~models.Q(sigle=""), name="communautes_sigle_rempli"),
            models.CheckConstraint(condition=~models.Q(slug=""), name="communautes_slug_rempli"),
            models.CheckConstraint(
                condition=models.Q(plateformes__contained_by=PlateformeCommunaute.values),
                name="communautes_plateformes_connues",
            ),
            # « contained_by » laisse passer un texte seul
            models.CheckConstraint(
                condition=Exact(
                    models.Func("plateformes", function="jsonb_typeof", output_field=models.CharField()), "array"
                ),
                name="communautes_plateformes_liste",
            ),
        ]

    def __str__(self) -> str:
        return self.nom
