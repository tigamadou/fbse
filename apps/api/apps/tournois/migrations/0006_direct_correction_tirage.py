"""Ce qu'écrit l'app « matchs » sur un tournoi et une épreuve (spec 4b, § 16)."""

from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("tournois", "0005_lieu_coherent")]

    operations = [
        # « db_default » : une insertion qui ignore la colonne reste permise
        migrations.AddField(
            model_name="tournoi",
            name="en_direct",
            field=models.BooleanField(db_default=False, default=False, verbose_name="en direct"),
        ),
        migrations.AddField(
            model_name="tournoi",
            name="corrige_le",
            field=models.DateTimeField(blank=True, null=True, verbose_name="résultat corrigé le"),
        ),
        migrations.AddField(
            model_name="tournoijeu",
            name="tirage_le",
            field=models.DateTimeField(blank=True, null=True, verbose_name="tirage fait le"),
        ),
    ]
