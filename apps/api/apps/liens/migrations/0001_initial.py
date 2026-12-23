from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="Lien",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("prefixe", models.CharField(max_length=1)),
                ("code", models.CharField(max_length=16)),
                ("cible", models.CharField(max_length=64)),
                ("cree_le", models.DateTimeField(auto_now_add=True)),
            ],
            options={
                "verbose_name": "lien court",
                "verbose_name_plural": "liens courts",
                "constraints": [
                    models.UniqueConstraint(fields=("prefixe", "code"), name="liens_code_unique"),
                    models.CheckConstraint(
                        condition=models.Q(("prefixe__regex", "^[a-z]$")), name="liens_prefixe_forme"
                    ),
                    models.CheckConstraint(
                        condition=models.Q(("code__regex", "^[a-z0-9-]{2,16}$")), name="liens_code_forme"
                    ),
                ],
            },
        ),
    ]
