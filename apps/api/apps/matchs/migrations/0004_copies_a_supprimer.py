from django.db import migrations, models
from django.utils import timezone


class Migration(migrations.Migration):
    dependencies = [("matchs", "0003_garde_fous")]

    operations = [
        migrations.CreateModel(
            name="CopieASupprimer",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("chemins", models.JSONField(verbose_name="chemins dans le stockage public")),
                ("le", models.DateTimeField(default=timezone.now, verbose_name="notée le")),
            ],
            options={
                "verbose_name": "copie publique à supprimer",
                "verbose_name_plural": "copies publiques à supprimer",
            },
        ),
    ]
