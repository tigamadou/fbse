from typing import TypeAlias

from django.db import models


class CleChiffre(models.TextChoices):
    """Déclarées dans l'ordre d'affichage."""

    JOUEURS = "joueurs", "Joueurs"
    TEAMS = "teams", "Teams"
    TOURNOIS = "tournois", "Tournois"
    MATCHS = "matchs", "Matchs"
    LIEUX = "lieux", "Lieux"


class ChiffreCle(models.Model):
    # Hors de la classe pour que « Meta » puisse le lire
    Cle: TypeAlias = CleChiffre  # noqa: UP040 (« type » ne donnerait pas accès aux valeurs)

    cle = models.CharField("clé", max_length=16, choices=Cle, unique=True)
    valeur = models.PositiveIntegerField("valeur")

    class Meta:
        verbose_name = "chiffre clé"
        verbose_name_plural = "chiffres clés"
        constraints = [
            models.CheckConstraint(condition=models.Q(cle__in=CleChiffre.values), name="chiffres_cle_connue")
        ]

    def __str__(self) -> str:
        return self.cle
