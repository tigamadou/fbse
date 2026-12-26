from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [("joueurs", "0003_liens_courts")]

    operations = [
        migrations.AddField(
            model_name="joueur",
            name="prenom",
            field=models.CharField(blank=True, default="", max_length=60, verbose_name="prénom"),
        ),
        migrations.AddField(
            model_name="joueur",
            name="nom",
            field=models.CharField(blank=True, default="", max_length=60, verbose_name="nom"),
        ),
        migrations.AddConstraint(
            model_name="joueur",
            constraint=models.CheckConstraint(
                condition=models.Q(("nom", ""), ("prenom", ""))
                | (~models.Q(("prenom", "")) & ~models.Q(("nom", ""))),
                name="joueurs_prenom_et_nom_ensemble",
            ),
        ),
        migrations.AddConstraint(
            model_name="joueur",
            constraint=models.CheckConstraint(
                condition=models.Q(("mineur", False)) | models.Q(("nom", ""), ("prenom", "")),
                name="joueurs_mineur_sans_nom",
            ),
        ),
    ]
