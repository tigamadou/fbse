import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [("images", "0001_initial")]

    operations = [
        migrations.CreateModel(
            name="DateCle",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("mois", models.DateField(help_text="Toujours le premier du mois", verbose_name="mois")),
                ("titre_fr", models.CharField(max_length=120, verbose_name="titre")),
                ("titre_en", models.CharField(blank=True, max_length=120, verbose_name="titre (anglais)")),
                ("texte_fr", models.CharField(max_length=300, verbose_name="texte")),
                ("texte_en", models.CharField(blank=True, max_length=300, verbose_name="texte (anglais)")),
            ],
            options={
                "verbose_name": "date clé",
                "verbose_name_plural": "dates clés",
                "ordering": ["mois", "pk"],
            },
        ),
        migrations.CreateModel(
            name="Membre",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("nom", models.CharField(max_length=120, verbose_name="nom")),
                ("fonction_fr", models.CharField(max_length=120, verbose_name="fonction")),
                ("fonction_en", models.CharField(blank=True, max_length=120, verbose_name="fonction (anglais)")),
                ("presentation_fr", models.CharField(max_length=300, verbose_name="présentation")),
                (
                    "presentation_en",
                    models.CharField(blank=True, max_length=300, verbose_name="présentation (anglais)"),
                ),
                ("ordre", models.PositiveSmallIntegerField(default=0, verbose_name="ordre")),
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
            ],
            options={"verbose_name": "membre", "ordering": ["ordre", "pk"]},
        ),
        migrations.CreateModel(
            name="Commission",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("nom_fr", models.CharField(max_length=120, verbose_name="nom")),
                ("nom_en", models.CharField(blank=True, max_length=120, verbose_name="nom (anglais)")),
                ("role_fr", models.CharField(max_length=80, verbose_name="rôle")),
                ("role_en", models.CharField(blank=True, max_length=80, verbose_name="rôle (anglais)")),
                ("description_fr", models.CharField(max_length=300, verbose_name="description")),
                ("description_en", models.CharField(blank=True, max_length=300, verbose_name="description (anglais)")),
                ("presidence", models.CharField(max_length=120, verbose_name="présidence")),
                ("membres", models.PositiveSmallIntegerField(verbose_name="nombre de membres")),
                ("ordre", models.PositiveSmallIntegerField(default=0, verbose_name="ordre")),
            ],
            options={"verbose_name": "commission", "ordering": ["ordre", "pk"]},
        ),
        migrations.CreateModel(
            name="Ligue",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                (
                    "departement",
                    models.CharField(
                        choices=[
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
                        ],
                        max_length=10,
                        unique=True,
                        verbose_name="département",
                    ),
                ),
                (
                    "etat",
                    models.CharField(
                        choices=[("active", "Active"), ("en-creation", "En création")],
                        max_length=11,
                        verbose_name="état",
                    ),
                ),
                ("responsable", models.CharField(blank=True, max_length=120, verbose_name="responsable")),
                (
                    "role",
                    models.CharField(
                        blank=True,
                        choices=[("president", "Président"), ("correspondant", "Correspondant")],
                        max_length=13,
                        verbose_name="rôle",
                    ),
                ),
            ],
            options={
                "verbose_name": "ligue",
                "ordering": ["departement"],
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(
                            (
                                "departement__in",
                                [
                                    "alibori",
                                    "atacora",
                                    "atlantique",
                                    "borgou",
                                    "collines",
                                    "couffo",
                                    "donga",
                                    "littoral",
                                    "mono",
                                    "oueme",
                                    "plateau",
                                    "zou",
                                ],
                            )
                        ),
                        name="federation_ligue_departement_connu",
                    ),
                    models.CheckConstraint(
                        condition=models.Q(("etat__in", ["active", "en-creation"])), name="federation_ligue_etat_connu"
                    ),
                    models.CheckConstraint(
                        condition=models.Q(("role__in", ["", "president", "correspondant"])),
                        name="federation_ligue_role_connu",
                    ),
                    models.CheckConstraint(
                        condition=models.Q(
                            models.Q(("responsable", ""), ("role", "")),
                            models.Q(
                                models.Q(("responsable", ""), _negated=True), models.Q(("role", ""), _negated=True)
                            ),
                            _connector="OR",
                        ),
                        name="federation_ligue_responsable_et_role",
                    ),
                ],
            },
        ),
        migrations.CreateModel(
            name="Mandat",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("debut", models.PositiveSmallIntegerField(verbose_name="début")),
                ("fin", models.PositiveSmallIntegerField(verbose_name="fin")),
            ],
            options={
                "verbose_name": "mandat",
                "constraints": [
                    models.CheckConstraint(condition=models.Q(("id", 1)), name="federation_mandat_unique"),
                    models.CheckConstraint(
                        condition=models.Q(("fin__gt", models.F("debut"))), name="federation_mandat_ordre"
                    ),
                ],
            },
        ),
    ]
