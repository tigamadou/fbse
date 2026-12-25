"""Teams et passages. La base tient les invariants des passages (spec 3b, § 6)."""

from django.db import models

from apps.federation.models import Departement

FORME_TAG = r"^[A-Z0-9]{2,5}$"


class Team(models.Model):
    nom = models.CharField("nom", max_length=60)
    tag = models.CharField("tag", max_length=5)
    slug = models.SlugField("identifiant d'adresse", max_length=80, unique=True)
    ville = models.CharField("ville", max_length=60)
    departement = models.CharField("département", max_length=10, choices=Departement)
    # Toujours le premier du mois
    creation = models.DateField("création", null=True, blank=True)
    association = models.ForeignKey(
        "associations.Association",
        verbose_name="association affiliée",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="teams",
    )
    logo = models.ForeignKey(
        "images.Image", verbose_name="logo", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )

    class Meta:
        verbose_name = "team"
        ordering = ["nom", "slug"]
        constraints = [
            models.CheckConstraint(condition=~models.Q(nom=""), name="teams_nom_rempli"),
            models.CheckConstraint(condition=~models.Q(slug=""), name="teams_slug_rempli"),
            models.CheckConstraint(condition=~models.Q(ville=""), name="teams_ville_remplie"),
            models.CheckConstraint(
                condition=models.Q(departement__in=Departement.values), name="teams_departement_connu"
            ),
            models.CheckConstraint(condition=models.Q(tag__regex=FORME_TAG), name="teams_tag_forme"),
            models.UniqueConstraint(fields=["tag"], name="teams_tag_unique"),
            models.CheckConstraint(
                condition=models.Q(creation__isnull=True) | models.Q(creation__day=1), name="teams_creation_au_mois"
            ),
        ]

    def __str__(self) -> str:
        return self.nom


class JeuDeLaTeam(models.Model):
    """La liste ordonnée des jeux d'une team : elle dit à quoi la team joue."""

    team = models.ForeignKey(Team, on_delete=models.CASCADE, related_name="jeux")
    jeu = models.ForeignKey("jeux.Jeu", verbose_name="jeu", on_delete=models.PROTECT, related_name="listes_teams")
    ordre = models.PositiveSmallIntegerField("ordre")

    class Meta:
        verbose_name = "jeu d'une team"
        verbose_name_plural = "jeux d'une team"
        ordering = ["ordre", "pk"]
        constraints = [models.UniqueConstraint(fields=["team", "jeu"], name="teams_jeu_une_fois")]

    def __str__(self) -> str:
        return f"{self.team.nom} : {self.jeu.nom}"


class Passage(models.Model):
    """Un joueur, une team, un rôle, du mois d'entrée au mois de sortie.

    La migration 0001 interdit aussi le chevauchement de deux passages (joueur, team, rôle, jeu).
    """

    class Role(models.TextChoices):
        JOUEUR = "joueur", "Joueur"
        MANAGER = "manager", "Manager"
        ENTRAINEUR = "entraineur", "Entraîneur"

    team = models.ForeignKey(Team, verbose_name="team", on_delete=models.PROTECT, related_name="passages")
    joueur = models.ForeignKey(
        "joueurs.Joueur", verbose_name="joueur", on_delete=models.PROTECT, related_name="passages"
    )
    role = models.CharField("rôle", max_length=10, choices=Role)
    jeu = models.ForeignKey(
        "jeux.Jeu", verbose_name="jeu", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    capitaine = models.BooleanField("capitaine", default=False)
    # Toujours le premier du mois
    entree = models.DateField("entrée")
    # Vide : passage actuel
    sortie = models.DateField("sortie", null=True, blank=True)

    class Meta:
        verbose_name = "passage"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(role__in=["joueur", "manager", "entraineur"]), name="teams_role_connu"
            ),
            models.CheckConstraint(
                condition=~models.Q(role="joueur") | models.Q(jeu__isnull=False), name="teams_joueur_avec_jeu"
            ),
            models.CheckConstraint(
                condition=models.Q(capitaine=False) | models.Q(role="joueur"), name="teams_capitaine_joueur"
            ),
            models.CheckConstraint(condition=models.Q(entree__day=1), name="teams_entree_au_mois"),
            models.CheckConstraint(
                condition=models.Q(sortie__isnull=True) | models.Q(sortie__day=1), name="teams_sortie_au_mois"
            ),
            models.CheckConstraint(
                condition=models.Q(sortie__isnull=True) | models.Q(sortie__gte=models.F("entree")),
                name="teams_sortie_apres_entree",
            ),
            models.UniqueConstraint(
                fields=["team", "jeu"],
                condition=models.Q(capitaine=True, sortie__isnull=True),
                name="teams_un_capitaine",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.joueur.pseudo}, {self.team.nom} ({self.get_role_display()})"
