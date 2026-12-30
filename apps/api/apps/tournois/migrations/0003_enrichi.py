import datetime

import django.db.models.deletion
import django.db.models.functions.comparison
import django.db.models.lookups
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
CATEGORIES = [("open", "Open"), ("feminin", "Féminin"), ("jeunes", "Jeunes"), ("veterans", "Vétérans")]
PARTICIPANTS = [("joueurs", "Joueurs"), ("teams", "Teams")]


def texte(verbose: str, longueur: int) -> models.CharField:
    return models.CharField(blank=True, max_length=longueur, verbose_name=verbose)


class Migration(migrations.Migration):
    dependencies = [
        ("textes", "0001_initial"),
        ("tournois", "0002_rattachements"),
    ]

    operations = [
        migrations.AlterField(
            model_name="tournoi",
            name="lieu_fr",
            field=texte("lieu (français)", 120),
        ),
        migrations.AddField(
            model_name="tournoi",
            name="heure",
            field=models.TimeField(blank=True, help_text="Heure du Bénin", null=True, verbose_name="heure de début"),
        ),
        migrations.AddField(
            model_name="tournoi",
            name="en_ligne",
            field=models.BooleanField(default=False, verbose_name="en ligne"),
        ),
        migrations.AddField(
            model_name="tournoi",
            name="departement",
            field=models.CharField(blank=True, choices=DEPARTEMENTS, max_length=10, verbose_name="département"),
        ),
        migrations.AddField(
            model_name="tournoi",
            name="homologue",
            field=models.BooleanField(default=False, verbose_name="homologué"),
        ),
        migrations.AddField(
            model_name="tournoi",
            name="categorie",
            field=models.CharField(choices=CATEGORIES, default="open", max_length=8, verbose_name="catégorie"),
        ),
        migrations.AddField(
            model_name="tournoi",
            name="ouverture_inscriptions",
            field=models.DateField(blank=True, null=True, verbose_name="ouverture des inscriptions"),
        ),
        migrations.AddField(
            model_name="tournoi",
            name="cloture_inscriptions",
            field=models.DateTimeField(blank=True, null=True, verbose_name="clôture des inscriptions"),
        ),
        migrations.AddField(
            model_name="tournoi",
            name="age_minimum",
            field=models.PositiveSmallIntegerField(default=13, verbose_name="âge minimum"),
        ),
        migrations.AddField(
            model_name="tournoi",
            name="participation",
            field=models.PositiveIntegerField(
                default=0, help_text="0 : gratuite", verbose_name="participation en francs CFA"
            ),
        ),
        migrations.AddField("tournoi", "presentation_fr", texte("présentation (français)", 1000)),
        migrations.AddField("tournoi", "presentation_en", texte("présentation (anglais)", 1000)),
        migrations.AddField("tournoi", "accueil_fr", texte("accueil et pointage (français)", 160)),
        migrations.AddField("tournoi", "accueil_en", texte("accueil et pointage (anglais)", 160)),
        migrations.AddField("tournoi", "materiel_fr", texte("matériel (français)", 160)),
        migrations.AddField("tournoi", "materiel_en", texte("matériel (anglais)", 160)),
        migrations.AddField("tournoi", "spectateurs_fr", texte("spectateurs (français)", 160)),
        migrations.AddField("tournoi", "spectateurs_en", texte("spectateurs (anglais)", 160)),
        migrations.AddField("tournoi", "annulation_fr", texte("annulation (français)", 160)),
        migrations.AddField("tournoi", "annulation_en", texte("annulation (anglais)", 160)),
        migrations.AddField(
            model_name="tournoi",
            name="points_reglement",
            field=models.JSONField(blank=True, default=list, verbose_name="points du règlement"),
        ),
        migrations.AddField(
            model_name="tournoi",
            name="reglement",
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.PROTECT,
                related_name="+",
                to="textes.document",
                verbose_name="règlement",
            ),
        ),
        migrations.CreateModel(
            name="EtapeDuDeroule",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("ordre", models.PositiveSmallIntegerField(verbose_name="ordre")),
                ("titre_fr", models.CharField(max_length=80, verbose_name="titre (français)")),
                ("titre_en", texte("titre (anglais)", 80)),
                ("phrase_fr", models.CharField(max_length=160, verbose_name="phrase (français)")),
                ("phrase_en", texte("phrase (anglais)", 160)),
                ("horaire_fr", texte("horaire (français)", 40)),
                ("horaire_en", texte("horaire (anglais)", 40)),
                (
                    "tournoi",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="etapes",
                        to="tournois.tournoi",
                        verbose_name="tournoi",
                    ),
                ),
            ],
            options={
                "verbose_name": "étape du déroulé",
                "verbose_name_plural": "étapes du déroulé",
                "ordering": ["ordre"],
            },
        ),
        migrations.AddField(
            model_name="tournoijeu",
            name="participants",
            field=models.CharField(
                choices=PARTICIPANTS, default="joueurs", max_length=8, verbose_name="participants"
            ),
        ),
        migrations.AddField(
            model_name="tournoijeu",
            name="titulaires",
            field=models.PositiveSmallIntegerField(blank=True, null=True, verbose_name="titulaires par team"),
        ),
        migrations.AddField(
            model_name="tournoijeu",
            name="remplacants",
            field=models.PositiveSmallIntegerField(default=0, verbose_name="remplaçants par team"),
        ),
        migrations.AddField(
            model_name="tournoijeu",
            name="places",
            field=models.PositiveSmallIntegerField(blank=True, null=True, verbose_name="places"),
        ),
        migrations.AddConstraint(
            model_name="tournoi",
            constraint=models.CheckConstraint(
                condition=models.Q(
                    ("departement", ""), ("departement__in", [cle for cle, _ in DEPARTEMENTS]), _connector="OR"
                ),
                name="tournois_departement_connu",
            ),
        ),
        migrations.AddConstraint(
            model_name="tournoi",
            constraint=models.CheckConstraint(
                condition=models.Q(("homologue", True), ("officiel", True), _negated=True),
                name="tournois_officiel_ou_homologue",
            ),
        ),
        migrations.AddConstraint(
            model_name="tournoi",
            constraint=models.CheckConstraint(
                condition=models.Q(("categorie__in", [cle for cle, _ in CATEGORIES])),
                name="tournois_categorie_connue",
            ),
        ),
        migrations.AddConstraint(
            model_name="tournoi",
            constraint=models.CheckConstraint(
                condition=models.Q(("age_minimum__gte", 13)), name="tournois_age_minimum"
            ),
        ),
        migrations.AddConstraint(
            model_name="tournoi",
            constraint=models.CheckConstraint(
                condition=models.Q(
                    ("cloture_inscriptions__isnull", True),
                    django.db.models.lookups.LessThanOrEqual(
                        models.Func(
                            models.F("cloture_inscriptions"),
                            output_field=models.DateTimeField(),
                            template="(%(expressions)s AT TIME ZONE 'Africa/Porto-Novo')",
                        ),
                        models.Func(
                            models.F("debut"),
                            django.db.models.functions.comparison.Coalesce(
                                models.F("heure"), models.Value(datetime.time(23, 59, 59))
                            ),
                            arg_joiner=" + ",
                            output_field=models.DateTimeField(),
                            template="(%(expressions)s)",
                        ),
                    ),
                    _connector="OR",
                ),
                name="tournois_cloture_avant_debut",
            ),
        ),
        migrations.AddConstraint(
            model_name="tournoi",
            constraint=models.CheckConstraint(
                condition=models.Q(
                    ("statut", "annule"), models.Q(("annulation_en", ""), ("annulation_fr", "")), _connector="OR"
                ),
                name="tournois_annulation_reservee",
            ),
        ),
        migrations.AddConstraint(
            model_name="tournoi",
            constraint=models.CheckConstraint(
                condition=django.db.models.lookups.LessThanOrEqual(
                    models.Case(
                        models.When(
                            django.db.models.lookups.Exact(
                                models.Func(
                                    "points_reglement", function="jsonb_typeof", output_field=models.CharField()
                                ),
                                "array",
                            ),
                            then=models.Func(
                                "points_reglement",
                                function="jsonb_array_length",
                                output_field=models.IntegerField(),
                            ),
                        ),
                        default=models.Value(11),
                        output_field=models.IntegerField(),
                    ),
                    10,
                ),
                name="tournois_points_reglement",
            ),
        ),
        migrations.AddConstraint(
            model_name="etapeduderoule",
            constraint=models.CheckConstraint(
                condition=models.Q(("ordre__gte", 1), ("ordre__lte", 6)), name="tournois_etape_rang"
            ),
        ),
        migrations.AddConstraint(
            model_name="etapeduderoule",
            constraint=models.UniqueConstraint(fields=("tournoi", "ordre"), name="tournois_etape_unique"),
        ),
        migrations.AddConstraint(
            model_name="etapeduderoule",
            constraint=models.CheckConstraint(
                condition=models.Q(models.Q(("titre_fr", ""), _negated=True), models.Q(("phrase_fr", ""), _negated=True)),
                name="tournois_etape_remplie",
            ),
        ),
        migrations.AddConstraint(
            model_name="tournoijeu",
            constraint=models.CheckConstraint(
                condition=models.Q(("participants__in", [cle for cle, _ in PARTICIPANTS])),
                name="tournois_participants_connus",
            ),
        ),
        migrations.AddConstraint(
            model_name="tournoijeu",
            constraint=models.CheckConstraint(
                condition=models.Q(
                    models.Q(("participants", "teams"), ("titulaires__gte", 1), ("titulaires__isnull", False)),
                    models.Q(("participants", "joueurs"), ("remplacants", 0), ("titulaires__isnull", True)),
                    _connector="OR",
                ),
                name="tournois_epreuve_format",
            ),
        ),
        migrations.AddConstraint(
            model_name="tournoijeu",
            constraint=models.CheckConstraint(
                condition=models.Q(("places__isnull", True), models.Q(("places__gte", 2), ("places__lte", 256)), _connector="OR"),
                name="tournois_places_bornees",
            ),
        ),
    ]
