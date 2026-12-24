from django.db import models


class EnvoiCourriel(models.Model):
    """Journal des e-mails : un enregistrement par message demandé, quel que soit son sort."""

    class Etat(models.TextChoices):
        EN_ATTENTE = "en_attente", "en attente"
        ENVOYE = "envoye", "envoyé"
        ECHEC = "echec", "échec"

    destinataire = models.EmailField()
    type_message = models.CharField(max_length=50)
    sujet = models.CharField(max_length=255)
    # Vidés une fois le message parti : ils peuvent contenir des liens de connexion ou de confirmation
    texte = models.TextField(blank=True)
    html = models.TextField(blank=True)
    etat = models.CharField(max_length=20, choices=Etat, default=Etat.EN_ATTENTE)
    erreur = models.TextField(blank=True)
    tentatives = models.PositiveSmallIntegerField(default=0)
    cree_le = models.DateTimeField(auto_now_add=True)
    envoye_le = models.DateTimeField(null=True, blank=True)
    repondre_a = models.EmailField(blank=True)
    # Repris après l'échec, toutes les heures pendant trois jours
    persistant = models.BooleanField(default=False)
    # Date du prochain essai confié à la file ; vide : plus d'essai prévu
    essai_prevu_le = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = "envoi d'e-mail"
        verbose_name_plural = "envois d'e-mails"
        ordering = ["-cree_le"]

    def __str__(self) -> str:
        return f"{self.type_message} → {self.destinataire} ({self.get_etat_display()})"
