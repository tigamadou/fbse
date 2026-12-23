import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [("images", "0001_initial")]

    operations = [
        migrations.CreateModel(
            name="Association",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("nom", models.CharField(max_length=120, verbose_name="nom")),
                ("sigle", models.CharField(max_length=8, verbose_name="sigle")),
                ("slug", models.SlugField(max_length=120, unique=True, verbose_name="identifiant d'adresse")),
                ("ville", models.CharField(max_length=60, verbose_name="ville")),
                (
                    "image",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="+",
                        to="images.image",
                        verbose_name="logo",
                    ),
                ),
            ],
            options={
                "verbose_name": "association",
                "ordering": ["nom", "slug"],
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(("nom", ""), _negated=True), name="associations_nom_rempli"
                    ),
                    models.CheckConstraint(
                        condition=models.Q(("sigle", ""), _negated=True), name="associations_sigle_rempli"
                    ),
                    models.CheckConstraint(
                        condition=models.Q(("slug", ""), _negated=True), name="associations_slug_rempli"
                    ),
                ],
            },
        ),
    ]
