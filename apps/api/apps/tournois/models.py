from collections.abc import Sequence
from datetime import time
from typing import TypeAlias

from django.db import models, transaction
from django.db.models.functions import Coalesce
from django.db.models.lookups import Exact, LessThanOrEqual

from apps.federation.models import Departement
from apps.jeux.models import Jeu

AGE_MINIMUM = 13
FUSEAU_DU_BENIN = "Africa/Porto-Novo"
ETAPES_MAX, POINTS_MAX = 6, 10
PLACES_MIN, PLACES_MAX = 2, 256


class StatutTournoi(models.TextChoices):
    BROUILLON = "brouillon", "Brouillon"
    A_VENIR = "a-venir", "À venir"
    INSCRIPTIONS_OUVERTES = "inscriptions-ouvertes", "Inscriptions ouvertes"
    EN_COURS = "en-cours", "En cours"
    TERMINE = "termine", "Terminé"
    ANNULE = "annule", "Annulé"


class Categorie(models.TextChoices):
    """À qui le tournoi est réservé."""

    OPEN = "open", "Open"
    FEMININ = "feminin", "Féminin"
    JEUNES = "jeunes", "Jeunes"
    VETERANS = "veterans", "Vétérans"


class Participants(models.TextChoices):
    JOUEURS = "joueurs", "Joueurs"
    TEAMS = "teams", "Teams"


# Les instants comparés par la base : la clôture et le début, à l'heure du Bénin
_CLOTURE_AU_BENIN = models.Func(
    models.F("cloture_inscriptions"),
    template=f"(%(expressions)s AT TIME ZONE '{FUSEAU_DU_BENIN}')",
    output_field=models.DateTimeField(),
)
_DEBUT_AU_BENIN = models.Func(
    models.F("debut"),
    Coalesce(models.F("heure"), models.Value(time(23, 59, 59))),
    # « arg_joiner » avant « template » : la migration les écrit dans cet ordre, et Django compare l'ordre
    arg_joiner=" + ",
    template="(%(expressions)s)",
    output_field=models.DateTimeField(),
)
# Jamais « jsonb_array_length » sur un non-tableau : la base lèverait une erreur au lieu de refuser
_NOMBRE_DE_POINTS = models.Case(
    models.When(
        Exact(
            models.Func("points_reglement", function="jsonb_typeof", output_field=models.CharField()),
            "array",
        ),
        then=models.Func("points_reglement", function="jsonb_array_length", output_field=models.IntegerField()),
    ),
    default=models.Value(POINTS_MAX + 1),
    output_field=models.IntegerField(),
)


class Tournoi(models.Model):
    # Hors de la classe pour que « Meta » puisse le lire
    Statut: TypeAlias = StatutTournoi  # noqa: UP040 (« type » ne donnerait pas accès aux valeurs)
    Categorie: TypeAlias = Categorie  # noqa: UP040

    nom_fr = models.CharField("nom (français)", max_length=120)
    nom_en = models.CharField("nom (anglais)", max_length=120, blank=True)
    slug = models.SlugField("identifiant d'adresse", max_length=120, unique=True)
    # L'ordre choisi se lit par « liaisons » ou « premier_jeu » : « jeux.all() » ne le garantit pas
    jeux = models.ManyToManyField("jeux.Jeu", verbose_name="jeux", through="TournoiJeu", related_name="tournois")
    debut = models.DateField("début")
    fin = models.DateField("fin")
    heure = models.TimeField("heure de début", null=True, blank=True, help_text="Heure du Bénin")
    en_ligne = models.BooleanField("en ligne", default=False)
    lieu_fr = models.CharField("lieu (français)", max_length=120, blank=True)
    lieu_en = models.CharField("lieu (anglais)", max_length=120, blank=True)
    statut = models.CharField("statut", max_length=24, choices=Statut, default=Statut.BROUILLON)
    # Rattaché, le tournoi n'a pas de texte de lieu : le nom et la ville du lieu sont montrés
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
    # Vide pour un tournoi rattaché : le département est celui du lieu (voir « lecture.departement_affiche »)
    departement = models.CharField("département", max_length=10, choices=Departement, blank=True)
    homologue = models.BooleanField("homologué", default=False)
    categorie = models.CharField("catégorie", max_length=8, choices=Categorie, default=Categorie.OPEN)
    ouverture_inscriptions = models.DateField("ouverture des inscriptions", null=True, blank=True)
    cloture_inscriptions = models.DateTimeField("clôture des inscriptions", null=True, blank=True)
    age_minimum = models.PositiveSmallIntegerField("âge minimum", default=AGE_MINIMUM)
    participation = models.PositiveIntegerField("participation en francs CFA", default=0, help_text="0 : gratuite")
    presentation_fr = models.CharField("présentation (français)", max_length=1000, blank=True)
    presentation_en = models.CharField("présentation (anglais)", max_length=1000, blank=True)
    accueil_fr = models.CharField("accueil et pointage (français)", max_length=160, blank=True)
    accueil_en = models.CharField("accueil et pointage (anglais)", max_length=160, blank=True)
    materiel_fr = models.CharField("matériel (français)", max_length=160, blank=True)
    materiel_en = models.CharField("matériel (anglais)", max_length=160, blank=True)
    spectateurs_fr = models.CharField("spectateurs (français)", max_length=160, blank=True)
    spectateurs_en = models.CharField("spectateurs (anglais)", max_length=160, blank=True)
    annulation_fr = models.CharField("annulation (français)", max_length=160, blank=True)
    annulation_en = models.CharField("annulation (anglais)", max_length=160, blank=True)
    # Liste de {"fr", "en"}
    points_reglement = models.JSONField("points du règlement", default=list, blank=True)
    reglement = models.ForeignKey(
        "textes.Document",
        verbose_name="règlement",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="+",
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
            # Exactement une forme : en ligne, lieu de l'annuaire ou texte libre
            models.CheckConstraint(
                condition=models.Q(en_ligne=True, lieu_accueil__isnull=True, lieu_fr="", lieu_en="", departement="")
                | models.Q(en_ligne=False, lieu_accueil__isnull=False, lieu_fr="", lieu_en="", departement="")
                | (models.Q(en_ligne=False, lieu_accueil__isnull=True) & ~models.Q(lieu_fr="")),
                name="tournois_lieu_coherent",
            ),
            models.CheckConstraint(
                condition=models.Q(departement="") | models.Q(departement__in=Departement.values),
                name="tournois_departement_connu",
            ),
            models.CheckConstraint(
                condition=~models.Q(officiel=True, homologue=True), name="tournois_officiel_ou_homologue"
            ),
            models.CheckConstraint(
                condition=models.Q(categorie__in=Categorie.values), name="tournois_categorie_connue"
            ),
            models.CheckConstraint(condition=models.Q(age_minimum__gte=AGE_MINIMUM), name="tournois_age_minimum"),
            models.CheckConstraint(
                condition=models.Q(cloture_inscriptions__isnull=True)
                | models.Q(LessThanOrEqual(_CLOTURE_AU_BENIN, _DEBUT_AU_BENIN)),
                name="tournois_cloture_avant_debut",
            ),
            models.CheckConstraint(
                condition=models.Q(statut=StatutTournoi.ANNULE) | models.Q(annulation_fr="", annulation_en=""),
                name="tournois_annulation_reservee",
            ),
            models.CheckConstraint(
                condition=LessThanOrEqual(_NOMBRE_DE_POINTS, POINTS_MAX), name="tournois_points_reglement"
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


class EtapeDuDeroule(models.Model):
    tournoi = models.ForeignKey(Tournoi, verbose_name="tournoi", on_delete=models.CASCADE, related_name="etapes")
    ordre = models.PositiveSmallIntegerField("ordre")
    titre_fr = models.CharField("titre (français)", max_length=80)
    titre_en = models.CharField("titre (anglais)", max_length=80, blank=True)
    phrase_fr = models.CharField("phrase (français)", max_length=160)
    phrase_en = models.CharField("phrase (anglais)", max_length=160, blank=True)
    horaire_fr = models.CharField("horaire (français)", max_length=40, blank=True)
    horaire_en = models.CharField("horaire (anglais)", max_length=40, blank=True)

    class Meta:
        verbose_name = "étape du déroulé"
        verbose_name_plural = "étapes du déroulé"
        ordering = ["ordre"]
        constraints = [
            models.CheckConstraint(condition=models.Q(ordre__gte=1, ordre__lte=ETAPES_MAX), name="tournois_etape_rang"),
            models.UniqueConstraint(fields=["tournoi", "ordre"], name="tournois_etape_unique"),
            models.CheckConstraint(
                condition=~models.Q(titre_fr="") & ~models.Q(phrase_fr=""), name="tournois_etape_remplie"
            ),
        ]

    def __str__(self) -> str:
        return f"{self.tournoi} · {self.titre_fr}"


class TournoiJeu(models.Model):
    """Une épreuve : un jeu d'un tournoi."""

    Participants: TypeAlias = Participants  # noqa: UP040

    tournoi = models.ForeignKey(Tournoi, verbose_name="tournoi", on_delete=models.CASCADE, related_name="liaisons")
    jeu = models.ForeignKey("jeux.Jeu", verbose_name="jeu", on_delete=models.PROTECT, related_name="+")
    ordre = models.PositiveSmallIntegerField("ordre")
    participants = models.CharField("participants", max_length=8, choices=Participants, default=Participants.JOUEURS)
    titulaires = models.PositiveSmallIntegerField("titulaires par team", null=True, blank=True)
    remplacants = models.PositiveSmallIntegerField("remplaçants par team", default=0)
    places = models.PositiveSmallIntegerField("places", null=True, blank=True)

    class Meta:
        verbose_name = "jeu d'un tournoi"
        verbose_name_plural = "jeux d'un tournoi"
        ordering = ["ordre"]
        constraints = [
            models.UniqueConstraint(fields=["tournoi", "jeu"], name="tournois_jeu_unique"),
            models.UniqueConstraint(fields=["tournoi", "ordre"], name="tournois_ordre_unique"),
            models.CheckConstraint(
                condition=models.Q(participants__in=Participants.values), name="tournois_participants_connus"
            ),
            models.CheckConstraint(
                condition=models.Q(participants=Participants.TEAMS, titulaires__isnull=False, titulaires__gte=1)
                | models.Q(participants=Participants.JOUEURS, titulaires__isnull=True, remplacants=0),
                name="tournois_epreuve_format",
            ),
            models.CheckConstraint(
                condition=models.Q(places__isnull=True) | models.Q(places__gte=PLACES_MIN, places__lte=PLACES_MAX),
                name="tournois_places_bornees",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.tournoi} · {self.jeu}"
