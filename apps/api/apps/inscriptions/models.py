"""Inscriptions aux épreuves et joueurs alignés (spec 4a, § 5). La base tient les places et les unicités."""

from typing import TypeAlias

from django.db import models
from django.utils import timezone


class Etat(models.TextChoices):
    INSCRITE = "inscrite", "Inscrite"
    RETIREE = "retiree", "Retirée"
    PRESENTE = "presente", "Présente"


class Origine(models.TextChoices):
    EN_LIGNE = "en-ligne", "En ligne"
    SUR_PLACE = "sur-place", "Sur place"
    FEDERATION = "federation", "Saisie par la fédération"


class Inscription(models.Model):
    """Un joueur ou une team à une épreuve : une seule ligne, même retirée."""

    # Hors de la classe pour que « Meta » puisse les lire
    Etat: TypeAlias = Etat  # noqa: UP040 (« type » ne donnerait pas accès aux valeurs)
    Origine: TypeAlias = Origine  # noqa: UP040

    epreuve = models.ForeignKey(
        "tournois.TournoiJeu", verbose_name="épreuve", on_delete=models.PROTECT, related_name="inscriptions"
    )
    joueur = models.ForeignKey(
        "joueurs.Joueur",
        verbose_name="joueur",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="inscriptions",
    )
    team = models.ForeignKey(
        "teams.Team",
        verbose_name="team",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="inscriptions",
    )
    etat = models.CharField("état", max_length=10, choices=Etat, default=Etat.INSCRITE)
    origine = models.CharField("origine", max_length=10, choices=Origine)
    tete_de_serie = models.PositiveSmallIntegerField("tête de série", null=True, blank=True)
    inscrite_le = models.DateTimeField("inscrite le", default=timezone.now)

    class Meta:
        verbose_name = "inscription"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(joueur__isnull=False, team__isnull=True)
                | models.Q(joueur__isnull=True, team__isnull=False),
                name="inscriptions_joueur_ou_team",
            ),
            models.CheckConstraint(condition=models.Q(etat__in=Etat.values), name="inscriptions_etat_connu"),
            models.CheckConstraint(condition=models.Q(origine__in=Origine.values), name="inscriptions_origine_connue"),
            models.CheckConstraint(
                condition=models.Q(tete_de_serie__isnull=True) | models.Q(tete_de_serie__gte=1),
                name="inscriptions_tete_positive",
            ),
            models.UniqueConstraint(
                fields=["epreuve", "joueur"],
                condition=models.Q(joueur__isnull=False),
                name="inscriptions_joueur_une_fois",
            ),
            models.UniqueConstraint(
                fields=["epreuve", "team"],
                condition=models.Q(team__isnull=False),
                name="inscriptions_team_une_fois",
            ),
            models.UniqueConstraint(
                fields=["epreuve", "tete_de_serie"],
                condition=models.Q(tete_de_serie__isnull=False),
                name="inscriptions_tete_unique",
            ),
        ]

    def __str__(self) -> str:
        participant = self.joueur.pseudo if self.joueur else self.team.nom if self.team else ""
        return f"{self.epreuve} : {participant}"


class Aligne(models.Model):
    """Un joueur aligné par une team inscrite."""

    inscription = models.ForeignKey(
        Inscription, verbose_name="inscription", on_delete=models.CASCADE, related_name="alignes"
    )
    joueur = models.ForeignKey(
        "joueurs.Joueur", verbose_name="joueur", on_delete=models.PROTECT, related_name="alignements"
    )
    titulaire = models.BooleanField("titulaire")
    # Compté sur toute la composition, titulaires puis remplaçants
    ordre = models.PositiveSmallIntegerField("ordre")

    class Meta:
        verbose_name = "joueur aligné"
        verbose_name_plural = "joueurs alignés"
        ordering = ["ordre", "pk"]
        constraints = [
            models.UniqueConstraint(fields=["inscription", "joueur"], name="inscriptions_aligne_une_fois"),
            models.UniqueConstraint(fields=["inscription", "ordre"], name="inscriptions_aligne_ordre_unique"),
        ]

    def __str__(self) -> str:
        return f"{self.joueur.pseudo}, {self.inscription}"
