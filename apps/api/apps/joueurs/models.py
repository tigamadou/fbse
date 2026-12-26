from django.db import models
from django.db.models.lookups import Exact
from django.utils import timezone

from apps.federation.models import Departement


class Joueur(models.Model):
    """Ni contact ni date de naissance."""

    pseudo = models.CharField("pseudo", max_length=40)
    # Remplis ensemble ou vides ensemble ; vides pour un joueur marqué mineur
    prenom = models.CharField("prénom", max_length=60, blank=True, default="")
    nom = models.CharField("nom", max_length=60, blank=True, default="")
    slug = models.SlugField("identifiant d'adresse", max_length=60, unique=True)
    image = models.ForeignKey(
        "images.Image", verbose_name="photo", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    # Marqueur interne, jamais publié ; dans le doute, un joueur est mineur
    mineur = models.BooleanField("mineur", default=True)
    # Marqueur interne, jamais publié : sert une demande de retrait
    masque = models.BooleanField("masqué", default=False)
    departement = models.CharField("département", max_length=10, choices=Departement, blank=True)
    # Liste ordonnée de {"plateforme", "identifiant"}
    gamertags = models.JSONField("gamertags", default=list, blank=True)
    depuis = models.DateField("dans la base depuis", default=timezone.localdate)

    class Meta:
        verbose_name = "joueur"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(departement__in=["", *Departement.values]), name="joueurs_departement_connu"
            ),
            models.CheckConstraint(
                condition=Exact(
                    models.Func("gamertags", function="jsonb_typeof", output_field=models.CharField()), "array"
                ),
                name="joueurs_gamertags_liste",
            ),
            models.CheckConstraint(
                condition=models.Q(prenom="", nom="") | (~models.Q(prenom="") & ~models.Q(nom="")),
                name="joueurs_prenom_et_nom_ensemble",
            ),
            models.CheckConstraint(
                condition=models.Q(mineur=False) | models.Q(prenom="", nom=""), name="joueurs_mineur_sans_nom"
            ),
        ]

    def __str__(self) -> str:
        return self.pseudo

    @property
    def nom_complet(self) -> str | None:
        return f"{self.prenom} {self.nom}" if self.nom else None


class JeuDuJoueur(models.Model):
    """La liste ordonnée des jeux d'un joueur."""

    joueur = models.ForeignKey(Joueur, on_delete=models.CASCADE, related_name="jeux")
    jeu = models.ForeignKey("jeux.Jeu", verbose_name="jeu", on_delete=models.PROTECT, related_name="listes_joueurs")
    ordre = models.PositiveSmallIntegerField("ordre")

    class Meta:
        verbose_name = "jeu d'un joueur"
        verbose_name_plural = "jeux d'un joueur"
        ordering = ["ordre", "pk"]
        constraints = [models.UniqueConstraint(fields=["joueur", "jeu"], name="joueurs_jeu_une_fois")]

    def __str__(self) -> str:
        return f"{self.joueur.pseudo} : {self.jeu.nom}"
