from django.db import models
from django.db.models import Q


class Lien(models.Model):
    """Lien court permanent : la base refuse sa modification et sa suppression (migration 0002)."""

    prefixe = models.CharField(max_length=1)
    code = models.CharField(max_length=16)
    # Identifiant stable du contenu dans son app, jamais son slug
    cible = models.CharField(max_length=64)
    cree_le = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "lien court"
        verbose_name_plural = "liens courts"
        # Aucune unicité sur (prefixe, cible) : un contenu a autant de codes qu'on veut
        constraints = [
            models.UniqueConstraint(fields=["prefixe", "code"], name="liens_code_unique"),
            models.CheckConstraint(condition=Q(prefixe__regex=r"^[a-z]$"), name="liens_prefixe_forme"),
            models.CheckConstraint(condition=Q(code__regex=r"^[a-z0-9-]{2,16}$"), name="liens_code_forme"),
        ]

    def __str__(self) -> str:
        return f"{self.prefixe}/{self.code}"
