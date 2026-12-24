from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('courriel', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='envoicourriel',
            name='repondre_a',
            field=models.EmailField(blank=True, max_length=254),
        ),
        migrations.AddField(
            model_name='envoicourriel',
            name='persistant',
            field=models.BooleanField(default=False),
        ),
        migrations.AddField(
            model_name='envoicourriel',
            name='essai_prevu_le',
            field=models.DateTimeField(blank=True, null=True),
        ),
    ]
