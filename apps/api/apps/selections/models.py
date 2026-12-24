from django.db import models


class Selection(models.Model):
    """Une équipe nationale par jeu et catégorie. La saison est un champ : l'adresse reste stable."""

    class Categorie(models.TextChoices):
        OPEN = "open", "Open"
        FEMININ = "feminin", "Féminin"
        JEUNES = "jeunes", "Jeunes"

    class Etat(models.TextChoices):
        BROUILLON = "brouillon", "Brouillon"
        PUBLIEE = "publiee", "Publiée"
        RETIREE = "retiree", "Retirée"

    jeu = models.ForeignKey("jeux.Jeu", verbose_name="jeu", on_delete=models.PROTECT, related_name="+")
    categorie = models.CharField("catégorie", max_length=7, choices=Categorie)
    saison = models.CharField("saison", max_length=20)
    image = models.ForeignKey(
        "images.Image", verbose_name="photo", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    accroche_fr = models.CharField("accroche de la méthode (français)", max_length=200, blank=True)
    accroche_en = models.CharField("accroche de la méthode (anglais)", max_length=200, blank=True)
    etapes_fr = models.JSONField("étapes de la méthode (français)", default=list, blank=True)
    etapes_en = models.JSONField("étapes de la méthode (anglais)", default=list, blank=True)
    etat = models.CharField("état", max_length=9, choices=Etat, default=Etat.BROUILLON)
    publiee_le = models.DateTimeField("date de première publication", null=True, blank=True)
    slug = models.SlugField("identifiant d'adresse", max_length=80, unique=True)

    # Posé par `lecture.publiees()`
    echeances_a_venir: list["Echeance"]

    class Meta:
        verbose_name = "sélection"
        constraints = [models.UniqueConstraint(fields=["jeu", "categorie"], name="selections_jeu_categorie")]

    def __str__(self) -> str:
        return f"{self.jeu.nom} — {self.get_categorie_display()}"


class Effectif(models.Model):
    class Statut(models.TextChoices):
        TITULAIRE = "titulaire", "Titulaire"
        REMPLACANT = "remplacant", "Remplaçant"

    selection = models.ForeignKey(Selection, on_delete=models.CASCADE, related_name="effectif")
    joueur = models.ForeignKey(
        "joueurs.Joueur", verbose_name="joueur", on_delete=models.PROTECT, related_name="effectifs"
    )
    statut = models.CharField("statut", max_length=10, choices=Statut)
    capitaine = models.BooleanField("capitaine", default=False)
    nombre_selections = models.PositiveIntegerField("nombre de sélections", null=True, blank=True)
    rang = models.PositiveIntegerField("rang national", null=True, blank=True)
    ordre = models.PositiveSmallIntegerField("ordre d'affichage", default=0)

    class Meta:
        verbose_name = "ligne d'effectif"
        verbose_name_plural = "lignes d'effectif"
        ordering = ["ordre", "pk"]
        constraints = [
            models.UniqueConstraint(fields=["selection", "joueur"], name="selections_joueur_une_fois"),
            models.UniqueConstraint(
                fields=["selection"], condition=models.Q(capitaine=True), name="selections_un_capitaine"
            ),
        ]

    def __str__(self) -> str:
        return self.joueur.pseudo


class Staff(models.Model):
    selection = models.ForeignKey(Selection, on_delete=models.CASCADE, related_name="staff")
    nom = models.CharField("nom", max_length=80)
    role_fr = models.CharField("rôle (français)", max_length=80)
    role_en = models.CharField("rôle (anglais)", max_length=80, blank=True)
    ordre = models.PositiveSmallIntegerField("ordre d'affichage", default=0)

    class Meta:
        verbose_name = "membre du staff"
        verbose_name_plural = "membres du staff"
        ordering = ["ordre", "pk"]

    def __str__(self) -> str:
        return self.nom


class Echeance(models.Model):
    class Precision(models.TextChoices):
        JOUR = "jour", "Au jour"
        MOIS = "mois", "Au mois"

    class Type(models.TextChoices):
        COMPETITION = "competition", "Compétition"
        PREPARATION = "preparation", "Préparation"

    nom_fr = models.CharField("nom (français)", max_length=150)
    nom_en = models.CharField("nom (anglais)", max_length=150, blank=True)
    lieu_fr = models.CharField("lieu (français)", max_length=120, blank=True)
    lieu_en = models.CharField("lieu (anglais)", max_length=120, blank=True)
    debut = models.DateField("date de début")
    precision = models.CharField("précision", max_length=4, choices=Precision)
    type = models.CharField("type", max_length=11, choices=Type)
    selections = models.ManyToManyField(Selection, verbose_name="sélections concernées", related_name="echeances")

    class Meta:
        verbose_name = "échéance"

    def __str__(self) -> str:
        return self.nom_fr


class Resultat(models.Model):
    selection = models.ForeignKey(Selection, on_delete=models.CASCADE, related_name="resultats")
    joueur = models.ForeignKey(
        "joueurs.Joueur", verbose_name="joueur", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    rang = models.PositiveIntegerField("rang")
    competition_fr = models.CharField("compétition (français)", max_length=150)
    competition_en = models.CharField("compétition (anglais)", max_length=150, blank=True)
    # Toujours le premier du mois
    mois = models.DateField("mois")

    class Meta:
        verbose_name = "résultat"
        constraints = [models.CheckConstraint(condition=models.Q(rang__gte=1), name="selections_rang_positif")]

    def __str__(self) -> str:
        return f"{self.competition_fr} ({self.rang})"
