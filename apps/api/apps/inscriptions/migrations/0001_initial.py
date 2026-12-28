import django.db.models.deletion
import django.utils.timezone
from django.db import migrations, models

ETATS = [("inscrite", "Inscrite"), ("retiree", "Retirée"), ("presente", "Présente")]
ORIGINES = [("en-ligne", "En ligne"), ("sur-place", "Sur place"), ("federation", "Saisie par la fédération")]


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        ("joueurs", "0004_noms"),
        ("teams", "0001_initial"),
        ("tournois", "0005_lieu_coherent"),
    ]

    operations = [
        migrations.CreateModel(
            name="Inscription",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("etat", models.CharField(choices=ETATS, default="inscrite", max_length=10, verbose_name="état")),
                ("origine", models.CharField(choices=ORIGINES, max_length=10, verbose_name="origine")),
                (
                    "tete_de_serie",
                    models.PositiveSmallIntegerField(blank=True, null=True, verbose_name="tête de série"),
                ),
                ("inscrite_le", models.DateTimeField(default=django.utils.timezone.now, verbose_name="inscrite le")),
                (
                    "epreuve",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="inscriptions",
                        to="tournois.tournoijeu",
                        verbose_name="épreuve",
                    ),
                ),
                (
                    "joueur",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="inscriptions",
                        to="joueurs.joueur",
                        verbose_name="joueur",
                    ),
                ),
                (
                    "team",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="inscriptions",
                        to="teams.team",
                        verbose_name="team",
                    ),
                ),
            ],
            options={
                "verbose_name": "inscription",
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(("joueur__isnull", False), ("team__isnull", True))
                        | models.Q(("joueur__isnull", True), ("team__isnull", False)),
                        name="inscriptions_joueur_ou_team",
                    ),
                    models.CheckConstraint(
                        condition=models.Q(("etat__in", ["inscrite", "retiree", "presente"])),
                        name="inscriptions_etat_connu",
                    ),
                    models.CheckConstraint(
                        condition=models.Q(("origine__in", ["en-ligne", "sur-place", "federation"])),
                        name="inscriptions_origine_connue",
                    ),
                    models.CheckConstraint(
                        condition=models.Q(("tete_de_serie__isnull", True), ("tete_de_serie__gte", 1), _connector="OR"),
                        name="inscriptions_tete_positive",
                    ),
                    models.UniqueConstraint(
                        condition=models.Q(("joueur__isnull", False)),
                        fields=("epreuve", "joueur"),
                        name="inscriptions_joueur_une_fois",
                    ),
                    models.UniqueConstraint(
                        condition=models.Q(("team__isnull", False)),
                        fields=("epreuve", "team"),
                        name="inscriptions_team_une_fois",
                    ),
                    models.UniqueConstraint(
                        condition=models.Q(("tete_de_serie__isnull", False)),
                        fields=("epreuve", "tete_de_serie"),
                        name="inscriptions_tete_unique",
                    ),
                ],
            },
        ),
        migrations.CreateModel(
            name="Aligne",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("titulaire", models.BooleanField(verbose_name="titulaire")),
                ("ordre", models.PositiveSmallIntegerField(verbose_name="ordre")),
                (
                    "inscription",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="alignes",
                        to="inscriptions.inscription",
                        verbose_name="inscription",
                    ),
                ),
                (
                    "joueur",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="alignements",
                        to="joueurs.joueur",
                        verbose_name="joueur",
                    ),
                ),
            ],
            options={
                "verbose_name": "joueur aligné",
                "verbose_name_plural": "joueurs alignés",
                "ordering": ["ordre", "pk"],
                "constraints": [
                    models.UniqueConstraint(fields=("inscription", "joueur"), name="inscriptions_aligne_une_fois"),
                    models.UniqueConstraint(fields=("inscription", "ordre"), name="inscriptions_aligne_ordre_unique"),
                ],
            },
        ),
    ]
