from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [("partenaires", "0001_initial")]

    operations = [
        # La valeur par défaut classe les partenaires déjà enregistrés
        migrations.AddField(
            model_name="partenaire",
            name="niveau",
            field=models.CharField(
                choices=[
                    ("institutions", "Tutelle et institutions"),
                    ("federations", "Fédérations internationales"),
                    ("officiels", "Partenaires officiels"),
                    ("locaux", "Partenaires locaux"),
                ],
                default="officiels",
                max_length=12,
                verbose_name="niveau",
            ),
        ),
        migrations.AddField(
            model_name="partenaire",
            name="description_fr",
            field=models.CharField(blank=True, max_length=160, verbose_name="description (français)"),
        ),
        migrations.AddField(
            model_name="partenaire",
            name="description_en",
            field=models.CharField(blank=True, max_length=160, verbose_name="description (anglais)"),
        ),
        migrations.AddConstraint(
            model_name="partenaire",
            constraint=models.CheckConstraint(
                condition=models.Q(("niveau__in", ["institutions", "federations", "officiels", "locaux"])),
                name="partenaires_niveau_connu",
            ),
        ),
    ]
