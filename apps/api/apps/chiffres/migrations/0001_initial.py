from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="ChiffreCle",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                (
                    "cle",
                    models.CharField(
                        choices=[
                            ("joueurs", "Joueurs"),
                            ("teams", "Teams"),
                            ("tournois", "Tournois"),
                            ("matchs", "Matchs"),
                            ("lieux", "Lieux"),
                        ],
                        max_length=16,
                        unique=True,
                        verbose_name="clé",
                    ),
                ),
                ("valeur", models.PositiveIntegerField(verbose_name="valeur")),
            ],
            options={
                "verbose_name": "chiffre clé",
                "verbose_name_plural": "chiffres clés",
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(("cle__in", ["joueurs", "teams", "tournois", "matchs", "lieux"])),
                        name="chiffres_cle_connue",
                    ),
                ],
            },
        ),
    ]
