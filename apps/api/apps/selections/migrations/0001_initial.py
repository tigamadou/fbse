import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [("images", "0001_initial"), ("jeux", "0001_initial"), ("joueurs", "0001_initial")]

    operations = [
        migrations.CreateModel(
            name="Selection",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                (
                    "categorie",
                    models.CharField(
                        choices=[("open", "Open"), ("feminin", "Féminin"), ("jeunes", "Jeunes")],
                        max_length=7,
                        verbose_name="catégorie",
                    ),
                ),
                ("saison", models.CharField(max_length=20, verbose_name="saison")),
                (
                    "accroche_fr",
                    models.CharField(blank=True, max_length=200, verbose_name="accroche de la méthode (français)"),
                ),
                (
                    "accroche_en",
                    models.CharField(blank=True, max_length=200, verbose_name="accroche de la méthode (anglais)"),
                ),
                (
                    "etapes_fr",
                    models.JSONField(blank=True, default=list, verbose_name="étapes de la méthode (français)"),
                ),
                (
                    "etapes_en",
                    models.JSONField(blank=True, default=list, verbose_name="étapes de la méthode (anglais)"),
                ),
                (
                    "etat",
                    models.CharField(
                        choices=[("brouillon", "Brouillon"), ("publiee", "Publiée"), ("retiree", "Retirée")],
                        default="brouillon",
                        max_length=9,
                        verbose_name="état",
                    ),
                ),
                (
                    "publiee_le",
                    models.DateTimeField(blank=True, null=True, verbose_name="date de première publication"),
                ),
                ("slug", models.SlugField(max_length=80, unique=True, verbose_name="identifiant d'adresse")),
                (
                    "image",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="+",
                        to="images.image",
                        verbose_name="photo",
                    ),
                ),
                (
                    "jeu",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="+",
                        to="jeux.jeu",
                        verbose_name="jeu",
                    ),
                ),
            ],
            options={
                "verbose_name": "sélection",
                "constraints": [
                    models.UniqueConstraint(fields=("jeu", "categorie"), name="selections_jeu_categorie")
                ],
            },
        ),
        migrations.CreateModel(
            name="Effectif",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                (
                    "statut",
                    models.CharField(
                        choices=[("titulaire", "Titulaire"), ("remplacant", "Remplaçant")],
                        max_length=10,
                        verbose_name="statut",
                    ),
                ),
                ("capitaine", models.BooleanField(default=False, verbose_name="capitaine")),
                (
                    "nombre_selections",
                    models.PositiveIntegerField(blank=True, null=True, verbose_name="nombre de sélections"),
                ),
                ("rang", models.PositiveIntegerField(blank=True, null=True, verbose_name="rang national")),
                ("ordre", models.PositiveSmallIntegerField(default=0, verbose_name="ordre d'affichage")),
                (
                    "joueur",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="effectifs",
                        to="joueurs.joueur",
                        verbose_name="joueur",
                    ),
                ),
                (
                    "selection",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="effectif",
                        to="selections.selection",
                    ),
                ),
            ],
            options={
                "verbose_name": "ligne d'effectif",
                "verbose_name_plural": "lignes d'effectif",
                "ordering": ["ordre", "pk"],
                "constraints": [
                    models.UniqueConstraint(fields=("selection", "joueur"), name="selections_joueur_une_fois"),
                    models.UniqueConstraint(
                        condition=models.Q(("capitaine", True)),
                        fields=("selection",),
                        name="selections_un_capitaine",
                    ),
                ],
            },
        ),
        migrations.CreateModel(
            name="Staff",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("nom", models.CharField(max_length=80, verbose_name="nom")),
                ("role_fr", models.CharField(max_length=80, verbose_name="rôle (français)")),
                ("role_en", models.CharField(blank=True, max_length=80, verbose_name="rôle (anglais)")),
                ("ordre", models.PositiveSmallIntegerField(default=0, verbose_name="ordre d'affichage")),
                (
                    "selection",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="staff",
                        to="selections.selection",
                    ),
                ),
            ],
            options={
                "verbose_name": "membre du staff",
                "verbose_name_plural": "membres du staff",
                "ordering": ["ordre", "pk"],
            },
        ),
        migrations.CreateModel(
            name="Echeance",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("nom_fr", models.CharField(max_length=150, verbose_name="nom (français)")),
                ("nom_en", models.CharField(blank=True, max_length=150, verbose_name="nom (anglais)")),
                ("lieu_fr", models.CharField(blank=True, max_length=120, verbose_name="lieu (français)")),
                ("lieu_en", models.CharField(blank=True, max_length=120, verbose_name="lieu (anglais)")),
                ("debut", models.DateField(verbose_name="date de début")),
                (
                    "precision",
                    models.CharField(
                        choices=[("jour", "Au jour"), ("mois", "Au mois")], max_length=4, verbose_name="précision"
                    ),
                ),
                (
                    "type",
                    models.CharField(
                        choices=[("competition", "Compétition"), ("preparation", "Préparation")],
                        max_length=11,
                        verbose_name="type",
                    ),
                ),
                (
                    "selections",
                    models.ManyToManyField(
                        related_name="echeances", to="selections.selection", verbose_name="sélections concernées"
                    ),
                ),
            ],
            options={"verbose_name": "échéance"},
        ),
        migrations.CreateModel(
            name="Resultat",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("rang", models.PositiveIntegerField(verbose_name="rang")),
                ("competition_fr", models.CharField(max_length=150, verbose_name="compétition (français)")),
                ("competition_en", models.CharField(blank=True, max_length=150, verbose_name="compétition (anglais)")),
                ("mois", models.DateField(verbose_name="mois")),
                (
                    "joueur",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="+",
                        to="joueurs.joueur",
                        verbose_name="joueur",
                    ),
                ),
                (
                    "selection",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="resultats",
                        to="selections.selection",
                    ),
                ),
            ],
            options={
                "verbose_name": "résultat",
                "constraints": [
                    models.CheckConstraint(condition=models.Q(("rang__gte", 1)), name="selections_rang_positif")
                ],
            },
        ),
    ]
