from typing import TypeAlias

from django.db import models


# L'ordre des valeurs est celui des documents dans les fichiers de contenus/
class CleLegale(models.TextChoices):
    MENTIONS = "mentions-legales", "Mentions légales"
    CGU = "cgu", "Conditions générales d'utilisation"
    CONFIDENTIALITE = "confidentialite", "Politique de confidentialité"
    MINEURS = "protection-des-mineurs", "Protection des mineurs"


class Version(models.Model):
    """Une version d'un document légal. Publiée, elle ne change plus : un déclencheur le garantit en base."""

    Cle: TypeAlias = CleLegale  # noqa: UP040 (« type » ne donnerait pas accès aux valeurs)

    document = models.CharField("document", max_length=23, choices=Cle)
    majeur = models.PositiveSmallIntegerField("numéro majeur")
    mineur = models.PositiveSmallIntegerField("numéro mineur")
    mis_a_jour_le = models.DateField("date de mise à jour")
    introduction_fr = models.TextField("introduction (français)")
    introduction_en = models.TextField("introduction (anglais)", blank=True)
    # [{"cle": str, "titre": str, "corps": [bloc, …]}] : paragraphes et listes au format des actualités
    articles_fr = models.JSONField("articles (français)", default=list)
    articles_en = models.JSONField("articles (anglais)", default=list, blank=True)
    provisoire = models.BooleanField("provisoire", default=True)
    publiee = models.BooleanField("publiée", default=False)

    class Meta:
        verbose_name = "version d'un document légal"
        verbose_name_plural = "versions des documents légaux"
        constraints = [
            models.UniqueConstraint(fields=["document", "majeur", "mineur"], name="legal_version_numero_unique")
        ]

    def __str__(self) -> str:
        return f"{self.document} {self.numero}"

    @property
    def numero(self) -> str:
        return f"{self.majeur}.{self.mineur}"
