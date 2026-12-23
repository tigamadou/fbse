import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [("images", "0001_initial"), ("tournois", "0001_initial")]

    operations = [
        migrations.CreateModel(
            name="Article",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                (
                    "categorie",
                    models.CharField(
                        choices=[
                            ("competition", "Compétition"),
                            ("institution", "Institution"),
                            ("selection", "Sélection nationale"),
                            ("communaute", "Communauté"),
                        ],
                        max_length=12,
                        verbose_name="catégorie",
                    ),
                ),
                ("titre_fr", models.CharField(max_length=120, verbose_name="titre (français)")),
                ("titre_en", models.CharField(blank=True, max_length=120, verbose_name="titre (anglais)")),
                ("chapo_fr", models.CharField(max_length=300, verbose_name="chapô (français)")),
                ("chapo_en", models.CharField(blank=True, max_length=300, verbose_name="chapô (anglais)")),
                ("corps_fr", models.JSONField(default=list, verbose_name="corps (français)")),
                ("corps_en", models.JSONField(blank=True, default=list, verbose_name="corps (anglais)")),
                (
                    "description_photo_fr",
                    models.CharField(blank=True, max_length=300, verbose_name="description de la photo (français)"),
                ),
                (
                    "description_photo_en",
                    models.CharField(blank=True, max_length=300, verbose_name="description de la photo (anglais)"),
                ),
                ("legende_fr", models.CharField(blank=True, max_length=300, verbose_name="légende (français)")),
                ("legende_en", models.CharField(blank=True, max_length=300, verbose_name="légende (anglais)")),
                ("credit", models.CharField(blank=True, max_length=120, verbose_name="crédit")),
                (
                    "signature",
                    models.CharField(default="Service communication FBSE", max_length=120, verbose_name="signature"),
                ),
                (
                    "etat",
                    models.CharField(
                        choices=[("brouillon", "Brouillon"), ("publie", "Publié"), ("retire", "Retiré")],
                        default="brouillon",
                        max_length=9,
                        verbose_name="état",
                    ),
                ),
                ("publie_le", models.DateTimeField(blank=True, null=True, verbose_name="date de publication")),
                ("vedette", models.BooleanField(default=False, verbose_name="en vedette")),
                ("slug", models.SlugField(max_length=140, unique=True, verbose_name="identifiant d'adresse")),
                (
                    "image",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="+",
                        to="images.image",
                        verbose_name="photo",
                    ),
                ),
                (
                    "tournoi",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="+",
                        to="tournois.tournoi",
                        verbose_name="tournoi lié",
                    ),
                ),
            ],
            options={"verbose_name": "article"},
        ),
    ]
