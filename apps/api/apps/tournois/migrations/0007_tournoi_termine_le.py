"""La trace qu'un tournoi a été terminé survit à sa réouverture (spec 4b, § 5)."""

from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("tournois", "0006_direct_correction_tirage")]

    operations = [
        migrations.AddField(
            model_name="tournoi",
            name="termine_le",
            field=models.DateTimeField(blank=True, null=True, verbose_name="terminé le"),
        ),
    ]
