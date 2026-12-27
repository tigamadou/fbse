import django.db.models.deletion
import django.db.models.lookups
from django.db import migrations, models

DEPARTEMENTS = [
    ("alibori", "Alibori"),
    ("atacora", "Atacora"),
    ("atlantique", "Atlantique"),
    ("borgou", "Borgou"),
    ("collines", "Collines"),
    ("couffo", "Couffo"),
    ("donga", "Donga"),
    ("littoral", "Littoral"),
    ("mono", "Mono"),
    ("oueme", "Ouémé"),
    ("plateau", "Plateau"),
    ("zou", "Zou"),
]
EQUIPEMENTS = [
    "pc",
    "consoles",
    "ecrans-144",
    "sticks-arcade",
    "videoprojecteur",
    "scene",
    "diffusion",
    "climatisation",
    "secours-electrique",
]


def _texte(libelle: str) -> "models.CharField[str, str]":
    return models.CharField(blank=True, max_length=160, verbose_name=libelle)


class Migration(migrations.Migration):

    initial = True

    dependencies = [("images", "0001_initial")]

    operations = [
        migrations.CreateModel(
            name="Lieu",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("nom", models.CharField(max_length=80, verbose_name="nom")),
                ("slug", models.SlugField(max_length=100, unique=True, verbose_name="identifiant d'adresse")),
                ("publie", models.BooleanField(default=True, verbose_name="publié")),
                ("adresse", models.CharField(max_length=160, verbose_name="adresse postale")),
                ("ville", models.CharField(max_length=60, verbose_name="ville")),
                ("departement", models.CharField(choices=DEPARTEMENTS, max_length=10, verbose_name="département")),
                ("latitude", models.FloatField(blank=True, null=True, verbose_name="latitude")),
                ("longitude", models.FloatField(blank=True, null=True, verbose_name="longitude")),
                ("homologue", models.BooleanField(default=False, verbose_name="homologué")),
                ("capacite", models.PositiveIntegerField(blank=True, null=True, verbose_name="capacité")),
                ("postes", models.PositiveIntegerField(blank=True, null=True, verbose_name="postes")),
                ("equipements", models.JSONField(blank=True, default=list, verbose_name="équipements")),
                ("detail_postes_fr", _texte("détail des postes (français)")),
                ("detail_postes_en", _texte("détail des postes (anglais)")),
                ("precision_equipements_fr", _texte("précision sur les équipements (français)")),
                ("precision_equipements_en", _texte("précision sur les équipements (anglais)")),
                ("connexion_fr", _texte("connexion (français)")),
                ("connexion_en", _texte("connexion (anglais)")),
                ("accessibilite_fr", _texte("accessibilité (français)")),
                ("accessibilite_en", _texte("accessibilité (anglais)")),
                ("horaires_fr", _texte("horaires (français)")),
                ("horaires_en", _texte("horaires (anglais)")),
                ("responsable_nom", models.CharField(blank=True, max_length=80, verbose_name="nom du responsable")),
                (
                    "responsable_telephone",
                    models.CharField(blank=True, max_length=30, verbose_name="téléphone du responsable"),
                ),
                (
                    "responsable_courriel",
                    models.EmailField(blank=True, max_length=254, verbose_name="e-mail du responsable"),
                ),
                ("accord_le", models.DateField(blank=True, null=True, verbose_name="accord du responsable")),
                ("accueille_tournois", models.BooleanField(default=True, verbose_name="accueille des tournois")),
            ],
            options={
                "verbose_name": "lieu",
                "verbose_name_plural": "lieux",
                "ordering": ["nom", "slug"],
                "constraints": [
                    models.CheckConstraint(condition=models.Q(("nom", ""), _negated=True), name="lieux_nom_rempli"),
                    models.CheckConstraint(condition=models.Q(("slug", ""), _negated=True), name="lieux_slug_rempli"),
                    models.CheckConstraint(
                        condition=models.Q(("ville", ""), _negated=True), name="lieux_ville_remplie"
                    ),
                    models.CheckConstraint(
                        condition=models.Q(("departement__in", [code for code, _ in DEPARTEMENTS])),
                        name="lieux_departement_connu",
                    ),
                    models.CheckConstraint(
                        condition=models.Q(
                            models.Q(("latitude__isnull", True), ("longitude__isnull", True)),
                            models.Q(("latitude__isnull", False), ("longitude__isnull", False)),
                            _connector="OR",
                        ),
                        name="lieux_position_complete",
                    ),
                    models.CheckConstraint(
                        condition=models.Q(("equipements__contained_by", EQUIPEMENTS)),
                        name="lieux_equipements_connus",
                    ),
                    models.CheckConstraint(
                        condition=django.db.models.lookups.Exact(
                            models.Func("equipements", function="jsonb_typeof", output_field=models.CharField()),
                            "array",
                        ),
                        name="lieux_equipements_liste",
                    ),
                    models.CheckConstraint(
                        condition=models.Q(
                            ("accord_le__isnull", True),
                            models.Q(
                                ("responsable_courriel", ""), ("responsable_nom", ""), ("responsable_telephone", ""),
                                _negated=True,
                            ),
                            _connector="OR",
                        ),
                        name="lieux_accord_avec_contact",
                    ),
                ],
            },
        ),
        migrations.CreateModel(
            name="PhotoDeLieu",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("description_fr", models.CharField(max_length=160, verbose_name="description (français)")),
                ("description_en", _texte("description (anglais)")),
                ("ordre", models.PositiveSmallIntegerField(verbose_name="ordre")),
                (
                    "image",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="+",
                        to="images.image",
                        verbose_name="image",
                    ),
                ),
                (
                    "lieu",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="photos",
                        to="lieux.lieu",
                        verbose_name="lieu",
                    ),
                ),
            ],
            options={
                "verbose_name": "photo d'un lieu",
                "verbose_name_plural": "photos d'un lieu",
                "ordering": ["ordre", "pk"],
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(("description_fr", ""), _negated=True), name="lieux_photo_decrite"
                    ),
                ],
            },
        ),
    ]
