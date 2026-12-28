from django.db import migrations, models

OBJETS = [
    ("general", "Question générale"),
    ("presse", "Presse"),
    ("partenariat", "Partenariat"),
    ("affiliation", "Affiliation d'une association"),
    ("tournoi", "Organisation d'un tournoi"),
    ("referencement", "Référencer une communauté ou un lieu"),
    ("signalement", "Signalement"),
]


class Migration(migrations.Migration):
    dependencies = [("contact", "0001_initial")]

    operations = [
        migrations.AlterField(
            model_name="destinataire",
            name="objet",
            field=models.CharField(blank=True, choices=OBJETS, max_length=20, unique=True),
        ),
        migrations.AlterField(
            model_name="message",
            name="objet",
            field=models.CharField(choices=OBJETS, max_length=20),
        ),
    ]
