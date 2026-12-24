"""L'institution : dates clés, membres du bureau, commissions, ligues et mandat."""

from typing import TypeAlias

from django.db import models


class Departement(models.TextChoices):
    """Déclarés dans l'ordre alphabétique des noms : l'ordre des codes est le même."""

    ALIBORI = "alibori", "Alibori"
    ATACORA = "atacora", "Atacora"
    ATLANTIQUE = "atlantique", "Atlantique"
    BORGOU = "borgou", "Borgou"
    COLLINES = "collines", "Collines"
    COUFFO = "couffo", "Couffo"
    DONGA = "donga", "Donga"
    LITTORAL = "littoral", "Littoral"
    MONO = "mono", "Mono"
    OUEME = "oueme", "Ouémé"
    PLATEAU = "plateau", "Plateau"
    ZOU = "zou", "Zou"


class EtatLigue(models.TextChoices):
    ACTIVE = "active", "Active"
    EN_CREATION = "en-creation", "En création"


class RoleLigue(models.TextChoices):
    PRESIDENT = "president", "Président"
    CORRESPONDANT = "correspondant", "Correspondant"


class DateCle(models.Model):
    mois = models.DateField("mois", help_text="Toujours le premier du mois")
    titre_fr = models.CharField("titre", max_length=120)
    titre_en = models.CharField("titre (anglais)", max_length=120, blank=True)
    texte_fr = models.CharField("texte", max_length=300)
    texte_en = models.CharField("texte (anglais)", max_length=300, blank=True)

    class Meta:
        verbose_name = "date clé"
        verbose_name_plural = "dates clés"
        ordering = ["mois", "pk"]

    def __str__(self) -> str:
        return self.titre_fr


class Membre(models.Model):
    nom = models.CharField("nom", max_length=120)
    fonction_fr = models.CharField("fonction", max_length=120)
    fonction_en = models.CharField("fonction (anglais)", max_length=120, blank=True)
    presentation_fr = models.CharField("présentation", max_length=300)
    presentation_en = models.CharField("présentation (anglais)", max_length=300, blank=True)
    image = models.ForeignKey(
        "images.Image", models.PROTECT, verbose_name="photo", null=True, blank=True, related_name="+"
    )
    ordre = models.PositiveSmallIntegerField("ordre", default=0)

    class Meta:
        verbose_name = "membre"
        ordering = ["ordre", "pk"]

    def __str__(self) -> str:
        return self.nom


class Commission(models.Model):
    nom_fr = models.CharField("nom", max_length=120)
    nom_en = models.CharField("nom (anglais)", max_length=120, blank=True)
    role_fr = models.CharField("rôle", max_length=80)
    role_en = models.CharField("rôle (anglais)", max_length=80, blank=True)
    description_fr = models.CharField("description", max_length=300)
    description_en = models.CharField("description (anglais)", max_length=300, blank=True)
    presidence = models.CharField("présidence", max_length=120)
    membres = models.PositiveSmallIntegerField("nombre de membres")
    ordre = models.PositiveSmallIntegerField("ordre", default=0)

    class Meta:
        verbose_name = "commission"
        ordering = ["ordre", "pk"]

    def __str__(self) -> str:
        return self.nom_fr


class Ligue(models.Model):
    # Hors de la classe pour que « Meta » puisse les lire
    Departement: TypeAlias = Departement  # noqa: UP040 (« type » ne donnerait pas accès aux valeurs)
    Etat: TypeAlias = EtatLigue  # noqa: UP040
    Role: TypeAlias = RoleLigue  # noqa: UP040

    departement = models.CharField("département", max_length=10, choices=Departement, unique=True)
    etat = models.CharField("état", max_length=11, choices=Etat)
    responsable = models.CharField("responsable", max_length=120, blank=True)
    role = models.CharField("rôle", max_length=13, choices=Role, blank=True)

    class Meta:
        verbose_name = "ligue"
        ordering = ["departement"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(departement__in=Departement.values), name="federation_ligue_departement_connu"
            ),
            models.CheckConstraint(condition=models.Q(etat__in=EtatLigue.values), name="federation_ligue_etat_connu"),
            models.CheckConstraint(
                condition=models.Q(role__in=["", *RoleLigue.values]), name="federation_ligue_role_connu"
            ),
            models.CheckConstraint(
                condition=models.Q(responsable="", role="") | (~models.Q(responsable="") & ~models.Q(role="")),
                name="federation_ligue_responsable_et_role",
            ),
        ]

    def __str__(self) -> str:
        return self.departement


class Mandat(models.Model):
    """Un seul enregistrement : le mandat en cours."""

    debut = models.PositiveSmallIntegerField("début")
    fin = models.PositiveSmallIntegerField("fin")

    class Meta:
        verbose_name = "mandat"
        constraints = [
            models.CheckConstraint(condition=models.Q(id=1), name="federation_mandat_unique"),
            models.CheckConstraint(condition=models.Q(fin__gt=models.F("debut")), name="federation_mandat_ordre"),
        ]

    def __str__(self) -> str:
        return f"{self.debut}-{self.fin}"
