from collections.abc import Sequence
from typing import TypeAlias

from django.db import models, transaction

from apps.jeux.models import Jeu


class StatutTournoi(models.TextChoices):
    BROUILLON = "brouillon", "Brouillon"
    A_VENIR = "a-venir", "À venir"
    INSCRIPTIONS_OUVERTES = "inscriptions-ouvertes", "Inscriptions ouvertes"
    EN_COURS = "en-cours", "En cours"
    TERMINE = "termine", "Terminé"
    ANNULE = "annule", "Annulé"


class Tournoi(models.Model):
    # Hors de la classe pour que « Meta » puisse le lire
    Statut: TypeAlias = StatutTournoi  # noqa: UP040 (« type » ne donnerait pas accès aux valeurs)

    nom_fr = models.CharField("nom (français)", max_length=120)
    nom_en = models.CharField("nom (anglais)", max_length=120, blank=True)
    slug = models.SlugField("identifiant d'adresse", max_length=120, unique=True)
    # L'ordre choisi se lit par « liaisons » ou « premier_jeu » : « jeux.all() » ne le garantit pas
    jeux = models.ManyToManyField("jeux.Jeu", verbose_name="jeux", through="TournoiJeu", related_name="tournois")
    debut = models.DateField("début")
    fin = models.DateField("fin")
    lieu_fr = models.CharField("lieu (français)", max_length=120)
    lieu_en = models.CharField("lieu (anglais)", max_length=120, blank=True)
    statut = models.CharField("statut", max_length=24, choices=Statut, default=Statut.BROUILLON)
    # Le texte du lieu reste montré : le rattachement ne sert qu'aux fiches de l'annuaire et des communautés
    lieu_accueil = models.ForeignKey(
        "lieux.Lieu",
        verbose_name="lieu d'accueil",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="tournois",
    )
    communaute = models.ForeignKey(
        "communautes.Communaute",
        verbose_name="communauté organisatrice",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="tournois",
    )
    officiel = models.BooleanField("officiel", default=True)
    image = models.ForeignKey(
        "images.Image", verbose_name="image", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )

    class Meta:
        verbose_name = "tournoi"
        ordering = ["debut", "nom_fr"]
        constraints = [
            models.CheckConstraint(condition=~models.Q(nom_fr=""), name="tournois_nom_rempli"),
            models.CheckConstraint(condition=~models.Q(slug=""), name="tournois_slug_rempli"),
            models.CheckConstraint(condition=models.Q(fin__gte=models.F("debut")), name="tournois_dates_ordonnees"),
            models.CheckConstraint(
                condition=models.Q(statut__in=StatutTournoi.values),
                name="tournois_statut_connu",
            ),
        ]

    def __str__(self) -> str:
        return self.nom_fr

    @property
    def premier_jeu(self) -> Jeu | None:
        # « all() » et non « first() » : profite de prefetch_related("liaisons__jeu")
        return next((liaison.jeu for liaison in self.liaisons.all()), None)

    def definir_jeux(self, jeux: Sequence[Jeu]) -> None:
        """Remplace les jeux du tournoi, dans l'ordre donné."""
        if not jeux:
            raise ValueError("Un tournoi porte au moins un jeu.")
        with transaction.atomic():
            TournoiJeu.objects.filter(tournoi=self).delete()
            TournoiJeu.objects.bulk_create(
                TournoiJeu(tournoi=self, jeu=jeu, ordre=ordre) for ordre, jeu in enumerate(jeux, start=1)
            )
        # Un préchargement antérieur répondrait avec les anciens jeux
        prechargements = getattr(self, "_prefetched_objects_cache", {})
        prechargements.pop("liaisons", None)
        prechargements.pop("jeux", None)


class TournoiJeu(models.Model):
    tournoi = models.ForeignKey(Tournoi, verbose_name="tournoi", on_delete=models.CASCADE, related_name="liaisons")
    jeu = models.ForeignKey("jeux.Jeu", verbose_name="jeu", on_delete=models.PROTECT, related_name="+")
    ordre = models.PositiveSmallIntegerField("ordre")

    class Meta:
        verbose_name = "jeu d'un tournoi"
        verbose_name_plural = "jeux d'un tournoi"
        ordering = ["ordre"]
        constraints = [
            models.UniqueConstraint(fields=["tournoi", "jeu"], name="tournois_jeu_unique"),
            models.UniqueConstraint(fields=["tournoi", "ordre"], name="tournois_ordre_unique"),
        ]

    def __str__(self) -> str:
        return f"{self.tournoi} · {self.jeu}"
