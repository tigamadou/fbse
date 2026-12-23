import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [("images", "0001_initial")]

    operations = [
        migrations.CreateModel(
            name="Jeu",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("nom", models.CharField(max_length=60, verbose_name="nom")),
                ("code", models.CharField(max_length=8, unique=True, verbose_name="code")),
                ("slug", models.SlugField(max_length=60, unique=True, verbose_name="identifiant d'adresse")),
                ("actif", models.BooleanField(default=True, verbose_name="actif")),
                ("ordre", models.PositiveSmallIntegerField(default=0, verbose_name="ordre d'affichage")),
                (
                    "image",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="+",
                        to="images.image",
                        verbose_name="image",
                    ),
                ),
            ],
            options={
                "verbose_name": "jeu",
                "verbose_name_plural": "jeux",
                "ordering": ["ordre", "nom"],
                "constraints": [
                    models.CheckConstraint(condition=models.Q(("nom", ""), _negated=True), name="jeux_nom_rempli"),
                    models.CheckConstraint(condition=models.Q(("code", ""), _negated=True), name="jeux_code_rempli"),
                    models.CheckConstraint(condition=models.Q(("slug", ""), _negated=True), name="jeux_slug_rempli"),
                ],
            },
        ),
    ]
