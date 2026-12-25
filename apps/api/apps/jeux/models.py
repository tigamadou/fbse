from django.db import models
from django.db.models.lookups import Exact

AGES_PEGI = (3, 7, 12, 16, 18)


class Jeu(models.Model):
    nom = models.CharField("nom", max_length=60)
    code = models.CharField("code", max_length=8, unique=True)
    slug = models.SlugField("identifiant d'adresse", max_length=60, unique=True)
    actif = models.BooleanField("actif", default=True)
    ordre = models.PositiveSmallIntegerField("ordre d'affichage", default=0)
    image = models.ForeignKey(
        "images.Image", verbose_name="image", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    nom_complet = models.CharField("nom complet", max_length=80, blank=True)
    editeur = models.CharField("éditeur", max_length=60, blank=True)
    genre_fr = models.CharField("genre (français)", max_length=40, blank=True)
    genre_en = models.CharField("genre (anglais)", max_length=40, blank=True)
    format = models.CharField("format", max_length=20, blank=True)
    # Liste ordonnée de textes
    plateformes = models.JSONField("plateformes", default=list, blank=True)
    pegi = models.PositiveSmallIntegerField("âge PEGI", null=True, blank=True)
    presentation_fr = models.CharField("présentation (français)", max_length=600, blank=True)
    presentation_en = models.CharField("présentation (anglais)", max_length=600, blank=True)
    logo = models.ForeignKey(
        "images.Image", verbose_name="logo", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    banniere = models.ForeignKey(
        "images.Image", verbose_name="bannière", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    reglement = models.ForeignKey(
        "textes.Document", verbose_name="règlement", on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    # Première activation, posée par le service ; la base fige alors l'adresse (migration 0002)
    ouvert_le = models.DateTimeField("ouvert le", null=True, blank=True)

    class Meta:
        verbose_name = "jeu"
        verbose_name_plural = "jeux"
        ordering = ["ordre", "nom"]
        constraints = [
            models.CheckConstraint(condition=~models.Q(nom=""), name="jeux_nom_rempli"),
            models.CheckConstraint(condition=~models.Q(code=""), name="jeux_code_rempli"),
            models.CheckConstraint(condition=~models.Q(slug=""), name="jeux_slug_rempli"),
            models.CheckConstraint(
                condition=models.Q(pegi__isnull=True) | models.Q(pegi__in=AGES_PEGI), name="jeux_pegi_connu"
            ),
            models.CheckConstraint(
                condition=Exact(
                    models.Func("plateformes", function="jsonb_typeof", output_field=models.CharField()), "array"
                ),
                name="jeux_plateformes_liste",
            ),
        ]

    def __str__(self) -> str:
        return self.nom

    @property
    def nom_affiche(self) -> str:
        return self.nom_complet or self.nom
