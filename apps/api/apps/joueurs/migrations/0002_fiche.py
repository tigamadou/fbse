import django.db.models.deletion
import django.db.models.lookups
import django.utils.timezone
from django.db import migrations, models

DEPARTEMENTS = [
    ("alibori", "Alibori"),
    ("atacora", "Atacora"),
    ("atlantique", "Atlantique"),
    ("borgou", "Borgou"),
    ("collines", "Collines"),
    ("couffo", "Couffo"),
    ("donga", "Donga"),
    ("littoral", "Littoral"),
    ("mono", "Mono"),
    ("oueme", "Ouémé"),
    ("plateau", "Plateau"),
    ("zou", "Zou"),
]


class Migration(migrations.Migration):

    dependencies = [("joueurs", "0001_initial"), ("jeux", "0001_initial")]

    operations = [
        migrations.AddField(
            model_name="joueur",
            name="masque",
            field=models.BooleanField(default=False, verbose_name="masqué"),
        ),
        migrations.AddField(
            model_name="joueur",
            name="departement",
            field=models.CharField(blank=True, choices=DEPARTEMENTS, max_length=10, verbose_name="département"),
        ),
        migrations.AddField(
            model_name="joueur",
            name="gamertags",
            field=models.JSONField(blank=True, default=list, verbose_name="gamertags"),
        ),
        migrations.AddField(
            model_name="joueur",
            name="depuis",
            field=models.DateField(default=django.utils.timezone.localdate, verbose_name="dans la base depuis"),
        ),
        migrations.AddConstraint(
            model_name="joueur",
            constraint=models.CheckConstraint(
                condition=models.Q(("departement__in", ["", *(cle for cle, _ in DEPARTEMENTS)])),
                name="joueurs_departement_connu",
            ),
        ),
        migrations.AddConstraint(
            model_name="joueur",
            constraint=models.CheckConstraint(
                condition=django.db.models.lookups.Exact(
                    models.Func("gamertags", function="jsonb_typeof", output_field=models.CharField()), "array"
                ),
                name="joueurs_gamertags_liste",
            ),
        ),
        migrations.CreateModel(
            name="JeuDuJoueur",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("ordre", models.PositiveSmallIntegerField(verbose_name="ordre")),
                (
                    "jeu",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="listes_joueurs",
                        to="jeux.jeu",
                        verbose_name="jeu",
                    ),
                ),
                (
                    "joueur",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE, related_name="jeux", to="joueurs.joueur"
                    ),
                ),
            ],
            options={
                "verbose_name": "jeu d'un joueur",
                "verbose_name_plural": "jeux d'un joueur",
                "ordering": ["ordre", "pk"],
            },
        ),
        migrations.AddConstraint(
            model_name="jeudujoueur",
            constraint=models.UniqueConstraint(fields=("joueur", "jeu"), name="joueurs_jeu_une_fois"),
        ),
    ]
