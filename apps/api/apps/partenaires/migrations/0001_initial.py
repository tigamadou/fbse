import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [("images", "0001_initial")]

    operations = [
        migrations.CreateModel(
            name="Partenaire",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("nom", models.CharField(max_length=80, unique=True, verbose_name="nom")),
                ("lien", models.URLField(blank=True, verbose_name="lien")),
                ("ordre", models.PositiveSmallIntegerField(default=0, verbose_name="ordre d'affichage")),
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
                "verbose_name": "partenaire",
                "ordering": ["ordre", "nom"],
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(("nom", ""), _negated=True), name="partenaires_nom_rempli"
                    ),
                    models.CheckConstraint(
                        condition=models.Q(("lien", ""), ("lien__regex", "^https?://"), _connector="OR"),
                        name="partenaires_lien_web",
                    ),
                ],
            },
        ),
    ]
