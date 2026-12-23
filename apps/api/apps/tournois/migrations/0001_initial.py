import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [("images", "0001_initial"), ("jeux", "0001_initial")]

    operations = [
        migrations.CreateModel(
            name="Tournoi",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("nom_fr", models.CharField(max_length=120, verbose_name="nom (français)")),
                ("nom_en", models.CharField(blank=True, max_length=120, verbose_name="nom (anglais)")),
                ("slug", models.SlugField(max_length=120, unique=True, verbose_name="identifiant d'adresse")),
                ("debut", models.DateField(verbose_name="début")),
                ("fin", models.DateField(verbose_name="fin")),
                ("lieu_fr", models.CharField(max_length=120, verbose_name="lieu (français)")),
                ("lieu_en", models.CharField(blank=True, max_length=120, verbose_name="lieu (anglais)")),
                (
                    "statut",
                    models.CharField(
                        choices=[
                            ("brouillon", "Brouillon"),
                            ("a-venir", "À venir"),
                            ("inscriptions-ouvertes", "Inscriptions ouvertes"),
                            ("en-cours", "En cours"),
                            ("termine", "Terminé"),
                            ("annule", "Annulé"),
                        ],
                        default="brouillon",
                        max_length=24,
                        verbose_name="statut",
                    ),
                ),
                ("officiel", models.BooleanField(default=True, verbose_name="officiel")),
                (
                    "image",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="+",
                        to="images.image",
                        verbose_name="image",
                    ),
                ),
            ],
            options={
                "verbose_name": "tournoi",
                "ordering": ["debut", "nom_fr"],
            },
        ),
        migrations.CreateModel(
            name="TournoiJeu",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("ordre", models.PositiveSmallIntegerField(verbose_name="ordre")),
                (
                    "jeu",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="+",
                        to="jeux.jeu",
                        verbose_name="jeu",
                    ),
                ),
                (
                    "tournoi",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="liaisons",
                        to="tournois.tournoi",
                        verbose_name="tournoi",
                    ),
                ),
            ],
            options={
                "verbose_name": "jeu d'un tournoi",
                "verbose_name_plural": "jeux d'un tournoi",
                "ordering": ["ordre"],
            },
        ),
        migrations.AddField(
            model_name="tournoi",
            name="jeux",
            field=models.ManyToManyField(
                related_name="tournois", through="tournois.TournoiJeu", to="jeux.jeu", verbose_name="jeux"
            ),
        ),
        migrations.AddConstraint(
            model_name="tournoi",
            constraint=models.CheckConstraint(
                condition=models.Q(("nom_fr", ""), _negated=True), name="tournois_nom_rempli"
            ),
        ),
        migrations.AddConstraint(
            model_name="tournoi",
            constraint=models.CheckConstraint(
                condition=models.Q(("slug", ""), _negated=True), name="tournois_slug_rempli"
            ),
        ),
        migrations.AddConstraint(
            model_name="tournoi",
            constraint=models.CheckConstraint(
                condition=models.Q(("fin__gte", models.F("debut"))), name="tournois_dates_ordonnees"
            ),
        ),
        migrations.AddConstraint(
            model_name="tournoi",
            constraint=models.CheckConstraint(
                condition=models.Q(
                    ("statut__in", ["brouillon", "a-venir", "inscriptions-ouvertes", "en-cours", "termine", "annule"])
                ),
                name="tournois_statut_connu",
            ),
        ),
        migrations.AddConstraint(
            model_name="tournoijeu",
            constraint=models.UniqueConstraint(fields=("tournoi", "jeu"), name="tournois_jeu_unique"),
        ),
        migrations.AddConstraint(
            model_name="tournoijeu",
            constraint=models.UniqueConstraint(fields=("tournoi", "ordre"), name="tournois_ordre_unique"),
        ),
    ]
