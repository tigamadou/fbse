from django.core.files.storage import storages
from django.db import models


class Image(models.Model):
    """Image envoyée : l'original reste privé, ses déclinaisons nettoyées sont publiques.

    Sa description appartient à l'usage qui en est fait.
    """

    original = models.FileField("original", upload_to="images/originaux", max_length=200)
    # [[480, 270], …], largeurs croissantes
    largeurs_hauteurs = models.JSONField("dimensions des déclinaisons")
    dossier = models.CharField("dossier public", max_length=64, unique=True)
    cle_demo = models.PositiveSmallIntegerField("photo de démonstration", null=True, blank=True, unique=True)
    cree_le = models.DateTimeField("créée le", auto_now_add=True)

    class Meta:
        verbose_name = "image"

    def __str__(self) -> str:
        return self.dossier

    def _adresse_publique(self, nom: str) -> str:
        return str(storages["public"].url(f"{self.dossier}/{nom}"))

    @property
    def declinaisons(self) -> list[dict[str, int | str]]:
        return [
            {"largeur": largeur, "adresse": self._adresse_publique(f"{largeur}.webp")}
            for largeur, _ in self.largeurs_hauteurs
        ]

    @property
    def adresse(self) -> str:
        return self._adresse_publique(f"{self.largeur}.webp")

    @property
    def largeur(self) -> int:
        return int(self.largeurs_hauteurs[-1][0])

    @property
    def hauteur(self) -> int:
        return int(self.largeurs_hauteurs[-1][1])

    @property
    def partage(self) -> str:
        return self._adresse_publique("partage.jpg")
