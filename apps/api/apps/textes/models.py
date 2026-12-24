from typing import TypeAlias

from django.db import models

from apps.textes.stockage import StockageTextes


# L'ordre des valeurs est l'ordre d'affichage
class FamilleDocument(models.TextChoices):
    STATUTS = "statuts", "Statuts"
    REGLEMENT_INTERIEUR = "reglement-interieur", "Règlement intérieur"
    REGLEMENT_SPORTIF = "reglement-sportif", "Règlement sportif et annexes"
    REGLEMENT_DISCIPLINAIRE = "reglement-disciplinaire", "Règlement disciplinaire"
    POLITIQUES = "politiques", "Politiques"
    ASSEMBLEES = "assemblees", "Assemblées générales"


class LangueFichier(models.TextChoices):
    FR = "fr", "Français"
    EN = "en", "Anglais"


class FormatDocument(models.TextChoices):
    PDF = "PDF", "PDF"
    XLSX = "XLSX", "XLSX"


class Document(models.Model):
    Famille: TypeAlias = FamilleDocument  # noqa: UP040 (« type » ne donnerait pas accès aux valeurs)

    famille = models.CharField("famille", max_length=23, choices=Famille)
    titre_fr = models.CharField("titre (français)", max_length=160)
    titre_en = models.CharField("titre (anglais)", max_length=160, blank=True)
    version = models.CharField("version", max_length=20, blank=True)
    adopte_le = models.DateField("date d'adoption")
    ordre = models.PositiveSmallIntegerField("ordre", default=0)
    langue_fichier = models.CharField(
        "langue du fichier", max_length=2, choices=LangueFichier, default=LangueFichier.FR
    )
    publie = models.BooleanField("publié", default=False)
    # Original, dans le stockage privé ; « cle_publique » désigne la copie en ligne
    fichier = models.FileField("fichier", upload_to="textes/originaux", max_length=200)
    format = models.CharField("format", max_length=4, choices=FormatDocument)
    taille = models.PositiveIntegerField("taille en octets")
    cle_publique = models.CharField("clé publique", max_length=200, blank=True)

    class Meta:
        verbose_name = "document officiel"
        verbose_name_plural = "documents officiels"

    def __str__(self) -> str:
        return self.titre_fr

    @property
    def adresse(self) -> str:
        """Adresse de téléchargement ; chaîne vide si le document n'est pas en ligne."""
        return StockageTextes().url(self.cle_publique) if self.publie else ""
