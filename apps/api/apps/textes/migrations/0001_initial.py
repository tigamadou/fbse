from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="Document",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                (
                    "famille",
                    models.CharField(
                        choices=[
                            ("statuts", "Statuts"),
                            ("reglement-interieur", "Règlement intérieur"),
                            ("reglement-sportif", "Règlement sportif et annexes"),
                            ("reglement-disciplinaire", "Règlement disciplinaire"),
                            ("politiques", "Politiques"),
                            ("assemblees", "Assemblées générales"),
                        ],
                        max_length=23,
                        verbose_name="famille",
                    ),
                ),
                ("titre_fr", models.CharField(max_length=160, verbose_name="titre (français)")),
                ("titre_en", models.CharField(blank=True, max_length=160, verbose_name="titre (anglais)")),
                ("version", models.CharField(blank=True, max_length=20, verbose_name="version")),
                ("adopte_le", models.DateField(verbose_name="date d'adoption")),
                ("ordre", models.PositiveSmallIntegerField(default=0, verbose_name="ordre")),
                (
                    "langue_fichier",
                    models.CharField(
                        choices=[("fr", "Français"), ("en", "Anglais")],
                        default="fr",
                        max_length=2,
                        verbose_name="langue du fichier",
                    ),
                ),
                ("publie", models.BooleanField(default=False, verbose_name="publié")),
                (
                    "fichier",
                    models.FileField(max_length=200, upload_to="textes/originaux", verbose_name="fichier"),
                ),
                (
                    "format",
                    models.CharField(choices=[("PDF", "PDF"), ("XLSX", "XLSX")], max_length=4, verbose_name="format"),
                ),
                ("taille", models.PositiveIntegerField(verbose_name="taille en octets")),
                ("cle_publique", models.CharField(blank=True, max_length=200, verbose_name="clé publique")),
            ],
            options={
                "verbose_name": "document officiel",
                "verbose_name_plural": "documents officiels",
            },
        ),
    ]
