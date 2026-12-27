"""Lieux où jouer et leurs photos (spec 3c, § 5). Écrits par `apps.lieux.services`."""

from typing import TypeAlias

from django.db import models
from django.db.models.lookups import Exact

from apps.federation.models import Departement


class EquipementLieu(models.TextChoices):
    """Déclarés dans l'ordre d'affichage."""

    PC = "pc", "PC"
    CONSOLES = "consoles", "Consoles"
    ECRANS_144 = "ecrans-144", "Écrans 144 Hz"
    STICKS = "sticks-arcade", "Sticks arcade"
    VIDEOPROJECTEUR = "videoprojecteur", "Vidéoprojecteur"
    SCENE = "scene", "Scène"
    DIFFUSION = "diffusion", "Diffusion en direct"
    CLIMATISATION = "climatisation", "Climatisation"
    SECOURS = "secours-electrique", "Secours électrique"


class Lieu(models.Model):
    # Hors de la classe pour que « Meta » puisse le lire
    Equipement: TypeAlias = EquipementLieu  # noqa: UP040 (« type » ne donnerait pas accès aux valeurs)

    nom = models.CharField("nom", max_length=80)
    slug = models.SlugField("identifiant d'adresse", max_length=100, unique=True)
    publie = models.BooleanField("publié", default=True)
    adresse = models.CharField("adresse postale", max_length=160)
    ville = models.CharField("ville", max_length=60)
    departement = models.CharField("département", max_length=10, choices=Departement)
    latitude = models.FloatField("latitude", null=True, blank=True)
    longitude = models.FloatField("longitude", null=True, blank=True)
    homologue = models.BooleanField("homologué", default=False)
    capacite = models.PositiveIntegerField("capacité", null=True, blank=True)
    postes = models.PositiveIntegerField("postes", null=True, blank=True)
    # Pas d'ArrayField : il demanderait django.contrib.postgres
    equipements = models.JSONField("équipements", default=list, blank=True)
    detail_postes_fr = models.CharField("détail des postes (français)", max_length=160, blank=True)
    detail_postes_en = models.CharField("détail des postes (anglais)", max_length=160, blank=True)
    precision_equipements_fr = models.CharField("précision sur les équipements (français)", max_length=160, blank=True)
    precision_equipements_en = models.CharField("précision sur les équipements (anglais)", max_length=160, blank=True)
    connexion_fr = models.CharField("connexion (français)", max_length=160, blank=True)
    connexion_en = models.CharField("connexion (anglais)", max_length=160, blank=True)
    accessibilite_fr = models.CharField("accessibilité (français)", max_length=160, blank=True)
    accessibilite_en = models.CharField("accessibilité (anglais)", max_length=160, blank=True)
    horaires_fr = models.CharField("horaires (français)", max_length=160, blank=True)
    horaires_en = models.CharField("horaires (anglais)", max_length=160, blank=True)
    responsable_nom = models.CharField("nom du responsable", max_length=80, blank=True)
    responsable_telephone = models.CharField("téléphone du responsable", max_length=30, blank=True)
    responsable_courriel = models.EmailField("e-mail du responsable", max_length=254, blank=True)
    # Sans cette date, le contact n'est publié nulle part
    accord_le = models.DateField("accord du responsable", null=True, blank=True)
    accueille_tournois = models.BooleanField("accueille des tournois", default=True)

    class Meta:
        verbose_name = "lieu"
        verbose_name_plural = "lieux"
        ordering = ["nom", "slug"]
        constraints = [
            models.CheckConstraint(condition=~models.Q(nom=""), name="lieux_nom_rempli"),
            models.CheckConstraint(condition=~models.Q(slug=""), name="lieux_slug_rempli"),
            models.CheckConstraint(condition=~models.Q(ville=""), name="lieux_ville_remplie"),
            models.CheckConstraint(
                condition=models.Q(departement__in=Departement.values), name="lieux_departement_connu"
            ),
            models.CheckConstraint(
                condition=models.Q(latitude__isnull=True, longitude__isnull=True)
                | models.Q(latitude__isnull=False, longitude__isnull=False),
                name="lieux_position_complete",
            ),
            models.CheckConstraint(
                condition=models.Q(equipements__contained_by=EquipementLieu.values), name="lieux_equipements_connus"
            ),
            # « contained_by » laisse passer un texte seul
            models.CheckConstraint(
                condition=Exact(
                    models.Func("equipements", function="jsonb_typeof", output_field=models.CharField()), "array"
                ),
                name="lieux_equipements_liste",
            ),
            models.CheckConstraint(
                condition=models.Q(accord_le__isnull=True)
                | ~models.Q(responsable_nom="", responsable_telephone="", responsable_courriel=""),
                name="lieux_accord_avec_contact",
            ),
        ]

    def __str__(self) -> str:
        return self.nom


class PhotoDeLieu(models.Model):
    lieu = models.ForeignKey(Lieu, verbose_name="lieu", on_delete=models.CASCADE, related_name="photos")
    image = models.ForeignKey("images.Image", verbose_name="image", on_delete=models.PROTECT, related_name="+")
    description_fr = models.CharField("description (français)", max_length=160)
    description_en = models.CharField("description (anglais)", max_length=160, blank=True)
    ordre = models.PositiveSmallIntegerField("ordre")

    class Meta:
        verbose_name = "photo d'un lieu"
        verbose_name_plural = "photos d'un lieu"
        ordering = ["ordre", "pk"]
        constraints = [models.CheckConstraint(condition=~models.Q(description_fr=""), name="lieux_photo_decrite")]

    def __str__(self) -> str:
        return f"{self.lieu.nom} : {self.description_fr}"
