"""Phases, matchs, manches et classements (spec 4b, § 6). Les références aux autres apps sont des chaînes."""

from typing import TypeAlias

from django.db import models
from django.utils import timezone


class FormatPhase(models.TextChoices):
    POULES = "poules", "Poules"
    CHAMPIONNAT = "championnat", "Championnat"
    SIMPLE = "simple", "Élimination simple"
    DOUBLE = "double", "Élimination double"


class EtatPhase(models.TextChoices):
    A_TIRER = "a-tirer", "À tirer"
    EN_COURS = "en-cours", "En cours"
    A_DEPARTAGER = "a-departager", "À départager"
    FINIE = "finie", "Finie"


class EtatMatch(models.TextChoices):
    A_VENIR = "a-venir", "À venir"
    EN_DIRECT = "en-direct", "En direct"
    TERMINE = "termine", "Terminé"
    ANNULE = "annule", "Annulé"
    EXEMPTE = "exempte", "Exempté"


ETAPES_DE_PHASE_MAX = 3
COTES = ("", "a", "b")
FORFAITS = ("", "a", "b", "double")


class Phase(models.Model):
    """Une des phases d'une épreuve, dans l'ordre où elles se jouent."""

    # Hors de la classe pour que « Meta » puisse les lire
    Format: TypeAlias = FormatPhase  # noqa: UP040 (« type » ne donnerait pas accès aux valeurs)
    Etat: TypeAlias = EtatPhase  # noqa: UP040

    epreuve = models.ForeignKey(
        "tournois.TournoiJeu", verbose_name="épreuve", on_delete=models.CASCADE, related_name="phases"
    )
    ordre = models.PositiveSmallIntegerField("ordre")
    format = models.CharField("format", max_length=12, choices=Format)
    manches = models.PositiveSmallIntegerField("manches")
    manches_finale = models.PositiveSmallIntegerField("manches de la finale", null=True, blank=True)
    petite_finale = models.BooleanField("petite finale", default=False)
    poules = models.PositiveSmallIntegerField("poules", default=1)
    qualifies = models.PositiveSmallIntegerField("qualifiés", default=0)
    aller_retour = models.BooleanField("aller-retour", default=False)
    tiree_le = models.DateTimeField("tirée le", null=True, blank=True)
    etat = models.CharField("état", max_length=12, choices=Etat, default=Etat.A_TIRER)

    class Meta:
        verbose_name = "phase"
        ordering = ["ordre"]
        constraints = [
            models.UniqueConstraint(fields=["epreuve", "ordre"], name="matchs_phase_ordre_unique"),
            models.CheckConstraint(
                condition=models.Q(ordre__gte=1, ordre__lte=ETAPES_DE_PHASE_MAX), name="matchs_phase_ordre_borne"
            ),
            models.CheckConstraint(condition=models.Q(format__in=FormatPhase.values), name="matchs_phase_format_connu"),
            models.CheckConstraint(condition=models.Q(etat__in=EtatPhase.values), name="matchs_phase_etat_connu"),
        ]

    def __str__(self) -> str:
        return f"{self.epreuve} : phase {self.ordre}"


class Match(models.Model):
    """Une place d'un tableau ou d'une poule. Écrit ligne à ligne, jamais en masse : des caches suivent les signaux."""

    Etat: TypeAlias = EtatMatch  # noqa: UP040

    phase = models.ForeignKey(Phase, verbose_name="phase", on_delete=models.CASCADE, related_name="matchs")
    # Copie de celui de la phase : le numéro est unique dans tout le tournoi
    tournoi = models.ForeignKey(
        "tournois.Tournoi", verbose_name="tournoi", on_delete=models.CASCADE, related_name="matchs"
    )
    numero = models.PositiveIntegerField("numéro")
    cle = models.PositiveIntegerField("clé dans la phase")
    tableau = models.CharField("tableau", max_length=16)
    groupe = models.PositiveSmallIntegerField("poule", null=True, blank=True)
    tour = models.PositiveSmallIntegerField("tour")
    position = models.PositiveSmallIntegerField("position")
    journee = models.PositiveSmallIntegerField("journée", null=True, blank=True)
    manches = models.PositiveSmallIntegerField("manches")
    conditionnel = models.BooleanField("conditionnel", default=False)
    camp_a = models.ForeignKey(
        "inscriptions.Inscription",
        verbose_name="camp A",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="matchs_a",
    )
    camp_b = models.ForeignKey(
        "inscriptions.Inscription",
        verbose_name="camp B",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="matchs_b",
    )
    # D'où vient chaque camp : « participant » (clé de l'inscription), « vainqueur » ou « perdant » (clé d'un match de
    # la phase), « exempt »
    origine_a_genre = models.CharField("origine du camp A", max_length=12)
    origine_a_valeur = models.PositiveBigIntegerField("valeur d'origine du camp A", null=True, blank=True)
    origine_b_genre = models.CharField("origine du camp B", max_length=12)
    origine_b_valeur = models.PositiveBigIntegerField("valeur d'origine du camp B", null=True, blank=True)
    horaire = models.DateTimeField("horaire", null=True, blank=True)
    poste = models.CharField("poste", max_length=40, blank=True)
    etat = models.CharField("état", max_length=10, choices=Etat, default=Etat.A_VENIR)
    score_a = models.PositiveSmallIntegerField("score A", null=True, blank=True)
    score_b = models.PositiveSmallIntegerField("score B", null=True, blank=True)
    vainqueur = models.CharField("vainqueur", max_length=1, blank=True)
    forfait = models.CharField("forfait", max_length=6, blank=True)
    # Résultat posé par une disqualification : recalculé sans accord
    d_office = models.BooleanField("résultat d'office", default=False)
    version = models.PositiveIntegerField("version", default=1)
    corrige_le = models.DateTimeField("corrigé le", null=True, blank=True)
    capture = models.ForeignKey(
        "images.Image", verbose_name="capture", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    capture_publique = models.BooleanField("capture publique", default=False)

    class Meta:
        verbose_name = "match"
        ordering = ["numero"]
        constraints = [
            models.UniqueConstraint(fields=["tournoi", "numero"], name="matchs_numero_unique"),
            models.UniqueConstraint(fields=["phase", "cle"], name="matchs_cle_unique"),
            models.CheckConstraint(condition=models.Q(etat__in=EtatMatch.values), name="matchs_etat_connu"),
            models.CheckConstraint(condition=models.Q(vainqueur__in=COTES), name="matchs_vainqueur_connu"),
            models.CheckConstraint(condition=models.Q(forfait__in=FORFAITS), name="matchs_forfait_connu"),
        ]

    def __str__(self) -> str:
        return f"M{self.numero}"


class Manche(models.Model):
    """Le détail facultatif d'un match."""

    match = models.ForeignKey(Match, verbose_name="match", on_delete=models.CASCADE, related_name="manches_jouees")
    ordre = models.PositiveSmallIntegerField("ordre")
    score_a = models.PositiveSmallIntegerField("score A", null=True, blank=True)
    score_b = models.PositiveSmallIntegerField("score B", null=True, blank=True)
    personnage_a = models.CharField("personnage A", max_length=40, blank=True)
    personnage_b = models.CharField("personnage B", max_length=40, blank=True)
    vainqueur = models.CharField("vainqueur", max_length=1)

    class Meta:
        verbose_name = "manche"
        ordering = ["ordre"]
        constraints = [
            models.UniqueConstraint(fields=["match", "ordre"], name="matchs_manche_unique"),
            models.CheckConstraint(condition=models.Q(vainqueur__in=("a", "b")), name="matchs_manche_vainqueur"),
        ]

    def __str__(self) -> str:
        return f"{self.match}, manche {self.ordre}"


class ClassementFinal(models.Model):
    epreuve = models.ForeignKey(
        "tournois.TournoiJeu", verbose_name="épreuve", on_delete=models.CASCADE, related_name="classement"
    )
    inscription = models.ForeignKey(
        "inscriptions.Inscription", verbose_name="inscription", on_delete=models.PROTECT, related_name="places"
    )
    de = models.PositiveSmallIntegerField("place, de")
    a = models.PositiveSmallIntegerField("place, à")

    class Meta:
        verbose_name = "place finale"
        verbose_name_plural = "classement final"
        ordering = ["de", "inscription_id"]
        constraints = [
            models.UniqueConstraint(fields=["epreuve", "inscription"], name="matchs_classement_unique"),
            models.CheckConstraint(condition=models.Q(de__lte=models.F("a")), name="matchs_classement_places"),
        ]

    def __str__(self) -> str:
        return f"{self.inscription} : {self.de}"


class TirageAuSort(models.Model):
    """Rang tiré au sort entre ex æquo d'une poule."""

    phase = models.ForeignKey(Phase, verbose_name="phase", on_delete=models.CASCADE, related_name="tirages")
    groupe = models.PositiveSmallIntegerField("poule")
    inscription = models.ForeignKey(
        "inscriptions.Inscription", verbose_name="inscription", on_delete=models.PROTECT, related_name="+"
    )
    rang = models.PositiveSmallIntegerField("rang")

    class Meta:
        verbose_name = "tirage au sort"
        verbose_name_plural = "tirages au sort"
        constraints = [models.UniqueConstraint(fields=["phase", "inscription"], name="matchs_tirage_unique")]

    def __str__(self) -> str:
        return f"{self.phase}, poule {self.groupe} : {self.inscription}"


class Disqualification(models.Model):
    inscription = models.OneToOneField(
        "inscriptions.Inscription",
        verbose_name="inscription",
        on_delete=models.CASCADE,
        related_name="disqualification",
    )
    le = models.DateTimeField("le", default=timezone.now)
    # Clés des phases finies à ce moment : la disqualification ne les change pas
    epargnees = models.JSONField("phases épargnées", default=list)

    class Meta:
        verbose_name = "disqualification"

    def __str__(self) -> str:
        return str(self.inscription)


class Correction(models.Model):
    """Trace d'un résultat réécrit. Le motif reste ici : il n'est jamais publié."""

    match = models.ForeignKey(Match, verbose_name="match", on_delete=models.CASCADE, related_name="corrections")
    le = models.DateTimeField("le", default=timezone.now)
    motif = models.CharField("motif", max_length=300, blank=True)
    avant = models.JSONField("ancien résultat")
    effaces = models.JSONField("numéros des matchs effacés", default=list)

    class Meta:
        verbose_name = "correction"
        ordering = ["le", "pk"]

    def __str__(self) -> str:
        return f"{self.match}, {self.le:%Y-%m-%d}"


class CopieASupprimer(models.Model):
    """Fichiers publics d'une capture à effacer : la ligne ne part qu'une fois leur absence vérifiée."""

    chemins = models.JSONField("chemins dans le stockage public")
    le = models.DateTimeField("notée le", default=timezone.now)

    class Meta:
        verbose_name = "copie publique à supprimer"
        verbose_name_plural = "copies publiques à supprimer"

    def __str__(self) -> str:
        return ", ".join(self.chemins[:1])
