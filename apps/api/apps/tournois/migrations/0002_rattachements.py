import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("communautes", "0004_retirer_jeu_et_plateformes"),
        ("lieux", "0001_initial"),
        ("tournois", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="tournoi",
            name="lieu_accueil",
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.PROTECT,
                related_name="tournois",
                to="lieux.lieu",
                verbose_name="lieu d'accueil",
            ),
        ),
        migrations.AddField(
            model_name="tournoi",
            name="communaute",
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.PROTECT,
                related_name="tournois",
                to="communautes.communaute",
                verbose_name="communauté organisatrice",
            ),
        ),
    ]
