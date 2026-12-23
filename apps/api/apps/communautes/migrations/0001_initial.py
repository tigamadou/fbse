import django.db.models.deletion
import django.db.models.lookups
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [("images", "0001_initial"), ("jeux", "0001_initial")]

    operations = [
        migrations.CreateModel(
            name="Communaute",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("nom", models.CharField(max_length=80, verbose_name="nom")),
                ("sigle", models.CharField(max_length=6, verbose_name="sigle")),
                ("slug", models.SlugField(max_length=80, unique=True, verbose_name="identifiant d'adresse")),
                ("ville", models.CharField(max_length=60, verbose_name="ville")),
                ("membres", models.PositiveIntegerField(default=0, verbose_name="membres")),
                ("plateformes", models.JSONField(blank=True, default=list, verbose_name="plateformes")),
                (
                    "jeu",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="communautes",
                        to="jeux.jeu",
                        verbose_name="jeu",
                    ),
                ),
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
                "verbose_name": "communauté",
                "ordering": ["-membres", "nom"],
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(("nom", ""), _negated=True), name="communautes_nom_rempli"
                    ),
                    models.CheckConstraint(
                        condition=models.Q(("sigle", ""), _negated=True), name="communautes_sigle_rempli"
                    ),
                    models.CheckConstraint(
                        condition=models.Q(("slug", ""), _negated=True), name="communautes_slug_rempli"
                    ),
                    models.CheckConstraint(
                        condition=models.Q(("plateformes__contained_by", ["WhatsApp", "Discord", "Telegram", "TikTok"])),
                        name="communautes_plateformes_connues",
                    ),
                    models.CheckConstraint(
                        condition=django.db.models.lookups.Exact(
                            models.Func("plateformes", function="jsonb_typeof", output_field=models.CharField()),
                            "array",
                        ),
                        name="communautes_plateformes_liste",
                    ),
                ],
            },
        ),
    ]
