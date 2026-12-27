from typing import TYPE_CHECKING, TypeAlias

from django.db import models
from django.db.models import Q

from apps.federation.models import Departement
from apps.liens.externes import Service


class TypeCommunaute(models.TextChoices):
    JOUEURS = "joueurs", "Joueurs"
    FEMININE = "feminine", "Féminine"
    SCOLAIRE = "scolaire", "Scolaire et universitaire"


class Communaute(models.Model):
    # Hors de la classe pour que « Meta » puisse le lire
    Type: TypeAlias = TypeCommunaute  # noqa: UP040 (« type » ne donnerait pas accès aux valeurs)

    if TYPE_CHECKING:
        # Posé par « lecture.liens_publies() », jamais lu sans lui
        liens_controles: list[LienDeJonction]

    nom = models.CharField("nom", max_length=80)
    sigle = models.CharField("sigle", max_length=6)
    slug = models.SlugField("identifiant d'adresse", max_length=80, unique=True)
    publiee = models.BooleanField("publiée", default=True)
    ville = models.CharField("ville", max_length=60, blank=True)
    # Vide avec la ville : la communauté est « Nationale »
    departement = models.CharField("département", max_length=10, choices=Departement, blank=True)
    type = models.CharField("type", max_length=10, choices=TypeCommunaute, default=TypeCommunaute.JOUEURS)
    presentation_fr = models.CharField("présentation (français)", max_length=600, blank=True)
    presentation_en = models.CharField("présentation (anglais)", max_length=600, blank=True)
    membres = models.PositiveIntegerField("membres", default=0)
    creation = models.PositiveSmallIntegerField("année de création", null=True, blank=True)
    lieu_habituel = models.ForeignKey(
        "lieux.Lieu",
        verbose_name="lieu habituel",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="communautes",
    )
    image = models.ForeignKey(
        "images.Image", verbose_name="image", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )

    class Meta:
        verbose_name = "communauté"
        ordering = ["-membres", "nom"]
        constraints = [
            models.CheckConstraint(condition=~Q(nom=""), name="communautes_nom_rempli"),
            models.CheckConstraint(condition=~Q(sigle=""), name="communautes_sigle_rempli"),
            models.CheckConstraint(condition=~Q(slug=""), name="communautes_slug_rempli"),
            models.CheckConstraint(
                condition=Q(departement__in=["", *Departement.values]), name="communautes_departement_connu"
            ),
            models.CheckConstraint(
                condition=Q(ville="", departement="") | (~Q(ville="") & ~Q(departement="")),
                name="communautes_ville_et_departement",
            ),
            models.CheckConstraint(condition=Q(type__in=TypeCommunaute.values), name="communautes_type_connu"),
        ]

    def __str__(self) -> str:
        return self.nom

    @property
    def noms_jeux(self) -> list[str]:
        # « all() » seul : profite du préchargement, qui garde l'ordre saisi
        return [liste.jeu.nom for liste in self.jeux.all()]

    @property
    def ville_citee(self) -> str | None:
        """None pour une communauté nationale."""
        return self.ville or None

    @property
    def noms_plateformes(self) -> list[str]:
        return [str(Service(lien.service).label) for lien in self.liens_controles]


class JeuDeLaCommunaute(models.Model):
    communaute = models.ForeignKey(Communaute, verbose_name="communauté", on_delete=models.CASCADE, related_name="jeux")
    jeu = models.ForeignKey("jeux.Jeu", verbose_name="jeu", on_delete=models.PROTECT, related_name="listes_communautes")
    ordre = models.PositiveSmallIntegerField("ordre")

    class Meta:
        verbose_name = "jeu d'une communauté"
        verbose_name_plural = "jeux d'une communauté"
        ordering = ["ordre", "pk"]
        constraints = [models.UniqueConstraint(fields=["communaute", "jeu"], name="communautes_jeu_une_fois")]

    def __str__(self) -> str:
        return f"{self.communaute} · {self.jeu}"


class LienDeJonction(models.Model):
    communaute = models.ForeignKey(
        Communaute, verbose_name="communauté", on_delete=models.CASCADE, related_name="liens"
    )
    service = models.CharField("plateforme", max_length=2, choices=Service)
    adresse = models.CharField("adresse", max_length=200)
    precision_fr = models.CharField("précision (français)", max_length=80, blank=True)
    precision_en = models.CharField("précision (anglais)", max_length=80, blank=True)
    # Sans elle, le lien n'est publié nulle part
    controle_le = models.DateField("dernier contrôle", null=True, blank=True)
    ordre = models.PositiveSmallIntegerField("ordre")

    class Meta:
        verbose_name = "lien de jonction"
        verbose_name_plural = "liens de jonction"
        ordering = ["ordre", "pk"]
        constraints = [
            models.CheckConstraint(condition=Q(service__in=Service.values), name="communautes_service_connu"),
            models.UniqueConstraint(fields=["communaute", "service"], name="communautes_un_lien_par_plateforme"),
        ]

    def __str__(self) -> str:
        return f"{self.communaute} · {self.get_service_display()}"
