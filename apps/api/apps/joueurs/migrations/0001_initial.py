import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [("images", "0001_initial")]

    operations = [
        migrations.CreateModel(
            name="Joueur",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("pseudo", models.CharField(max_length=40, verbose_name="pseudo")),
                ("slug", models.SlugField(max_length=60, unique=True, verbose_name="identifiant d'adresse")),
                ("mineur", models.BooleanField(default=True, verbose_name="mineur")),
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
            ],
            options={"verbose_name": "joueur"},
        ),
    ]
