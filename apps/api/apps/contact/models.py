from django.db import models


class Objet(models.TextChoices):
    GENERAL = "general", "Question générale"
    PRESSE = "presse", "Presse"
    PARTENARIAT = "partenariat", "Partenariat"
    AFFILIATION = "affiliation", "Affiliation d'une association"
    TOURNOI = "tournoi", "Organisation d'un tournoi"
    REFERENCEMENT = "referencement", "Référencer une communauté ou un lieu"
    SIGNALEMENT = "signalement", "Signalement"


class Coordonnees(models.Model):
    """Coordonnées de la fédération : un seul enregistrement."""

    siege_fr = models.CharField(max_length=200, blank=True)
    siege_en = models.CharField(max_length=200, blank=True)
    horaires_fr = models.CharField(max_length=120, blank=True)
    horaires_en = models.CharField(max_length=120, blank=True)
    courriel = models.EmailField(blank=True)
    telephone = models.CharField(max_length=30, blank=True)
    whatsapp = models.CharField(max_length=30, blank=True)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)

    class Meta:
        verbose_name = "coordonnées"
        verbose_name_plural = "coordonnées"
        constraints = [models.CheckConstraint(condition=models.Q(pk=1), name="contact_coordonnees_uniques")]

    def __str__(self) -> str:
        return "Coordonnées"


class Question(models.Model):
    """Question fréquente, en texte simple."""

    question_fr = models.CharField(max_length=200)
    question_en = models.CharField(max_length=200, blank=True)
    reponse_fr = models.CharField(max_length=1000)
    reponse_en = models.CharField(max_length=1000, blank=True)
    ordre = models.PositiveSmallIntegerField(default=0)
    publiee = models.BooleanField(default=True)

    class Meta:
        verbose_name = "question fréquente"
        verbose_name_plural = "questions fréquentes"
        ordering = ["ordre", "pk"]

    def __str__(self) -> str:
        return self.question_fr


class Destinataire(models.Model):
    """Adresse qui reçoit les messages d'un objet ; l'objet vide désigne l'adresse par défaut."""

    objet = models.CharField(max_length=20, choices=Objet, blank=True, unique=True)
    courriel = models.EmailField()

    class Meta:
        verbose_name = "destinataire"

    def __str__(self) -> str:
        return f"{self.objet or 'par défaut'} → {self.courriel}"


class Message(models.Model):
    """Message reçu par le formulaire de contact."""

    reference = models.CharField(max_length=20, unique=True)
    objet = models.CharField(max_length=20, choices=Objet)
    nom = models.CharField(max_length=120)
    courriel = models.EmailField(max_length=254)
    message = models.TextField()
    media = models.CharField(max_length=120, blank=True)
    page_concernee = models.CharField(max_length=300, blank=True)
    langue = models.CharField(max_length=2)
    accord_le = models.DateTimeField()
    recu_le = models.DateTimeField(db_index=True)
    # Lignes du journal des e-mails nées de ce message : la purge les supprime avec lui
    envois = models.ManyToManyField("courriel.EnvoiCourriel", related_name="+", blank=True)

    class Meta:
        verbose_name = "message"

    def __str__(self) -> str:
        return self.reference
