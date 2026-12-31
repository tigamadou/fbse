from django.db import migrations, models
from django.db.models import deletion
from django.utils import timezone


def cle() -> models.BigAutoField:
    return models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        ("images", "__first__"),
        ("inscriptions", "0002_declencheurs"),
        ("tournois", "0006_direct_correction_tirage"),
    ]

    operations = [
        migrations.CreateModel(
            name="Phase",
            fields=[
                ("id", cle()),
                ("ordre", models.PositiveSmallIntegerField(verbose_name="ordre")),
                (
                    "format",
                    models.CharField(
                        choices=[
                            ("poules", "Poules"),
                            ("championnat", "Championnat"),
                            ("simple", "Élimination simple"),
                            ("double", "Élimination double"),
                        ],
                        max_length=12,
                        verbose_name="format",
                    ),
                ),
                ("manches", models.PositiveSmallIntegerField(verbose_name="manches")),
                (
                    "manches_finale",
                    models.PositiveSmallIntegerField(blank=True, null=True, verbose_name="manches de la finale"),
                ),
                ("petite_finale", models.BooleanField(default=False, verbose_name="petite finale")),
                ("poules", models.PositiveSmallIntegerField(default=1, verbose_name="poules")),
                ("qualifies", models.PositiveSmallIntegerField(default=0, verbose_name="qualifiés")),
                ("aller_retour", models.BooleanField(default=False, verbose_name="aller-retour")),
                ("tiree_le", models.DateTimeField(blank=True, null=True, verbose_name="tirée le")),
                (
                    "etat",
                    models.CharField(
                        choices=[
                            ("a-tirer", "À tirer"),
                            ("en-cours", "En cours"),
                            ("a-departager", "À départager"),
                            ("finie", "Finie"),
                        ],
                        default="a-tirer",
                        max_length=12,
                        verbose_name="état",
                    ),
                ),
                (
                    "epreuve",
                    models.ForeignKey(
                        on_delete=deletion.CASCADE,
                        related_name="phases",
                        to="tournois.tournoijeu",
                        verbose_name="épreuve",
                    ),
                ),
            ],
            options={"verbose_name": "phase", "ordering": ["ordre"]},
        ),
        migrations.CreateModel(
            name="Match",
            fields=[
                ("id", cle()),
                ("numero", models.PositiveIntegerField(verbose_name="numéro")),
                ("cle", models.PositiveIntegerField(verbose_name="clé dans la phase")),
                ("tableau", models.CharField(max_length=16, verbose_name="tableau")),
                ("groupe", models.PositiveSmallIntegerField(blank=True, null=True, verbose_name="poule")),
                ("tour", models.PositiveSmallIntegerField(verbose_name="tour")),
                ("position", models.PositiveSmallIntegerField(verbose_name="position")),
                ("journee", models.PositiveSmallIntegerField(blank=True, null=True, verbose_name="journée")),
                ("manches", models.PositiveSmallIntegerField(verbose_name="manches")),
                ("conditionnel", models.BooleanField(default=False, verbose_name="conditionnel")),
                ("origine_a_genre", models.CharField(max_length=12, verbose_name="origine du camp A")),
                (
                    "origine_a_valeur",
                    models.PositiveBigIntegerField(blank=True, null=True, verbose_name="valeur d'origine du camp A"),
                ),
                ("origine_b_genre", models.CharField(max_length=12, verbose_name="origine du camp B")),
                (
                    "origine_b_valeur",
                    models.PositiveBigIntegerField(blank=True, null=True, verbose_name="valeur d'origine du camp B"),
                ),
                ("horaire", models.DateTimeField(blank=True, null=True, verbose_name="horaire")),
                ("poste", models.CharField(blank=True, max_length=40, verbose_name="poste")),
                (
                    "etat",
                    models.CharField(
                        choices=[
                            ("a-venir", "À venir"),
                            ("en-direct", "En direct"),
                            ("termine", "Terminé"),
                            ("annule", "Annulé"),
                            ("exempte", "Exempté"),
                        ],
                        default="a-venir",
                        max_length=10,
                        verbose_name="état",
                    ),
                ),
                ("score_a", models.PositiveSmallIntegerField(blank=True, null=True, verbose_name="score A")),
                ("score_b", models.PositiveSmallIntegerField(blank=True, null=True, verbose_name="score B")),
                ("vainqueur", models.CharField(blank=True, max_length=1, verbose_name="vainqueur")),
                ("forfait", models.CharField(blank=True, max_length=6, verbose_name="forfait")),
                ("d_office", models.BooleanField(default=False, verbose_name="résultat d'office")),
                ("version", models.PositiveIntegerField(default=1, verbose_name="version")),
                ("corrige_le", models.DateTimeField(blank=True, null=True, verbose_name="corrigé le")),
                ("capture_publique", models.BooleanField(default=False, verbose_name="capture publique")),
                (
                    "camp_a",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=deletion.PROTECT,
                        related_name="matchs_a",
                        to="inscriptions.inscription",
                        verbose_name="camp A",
                    ),
                ),
                (
                    "camp_b",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=deletion.PROTECT,
                        related_name="matchs_b",
                        to="inscriptions.inscription",
                        verbose_name="camp B",
                    ),
                ),
                (
                    "capture",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=deletion.PROTECT,
                        related_name="+",
                        to="images.image",
                        verbose_name="capture",
                    ),
                ),
                (
                    "phase",
                    models.ForeignKey(
                        on_delete=deletion.CASCADE,
                        related_name="matchs",
                        to="matchs.phase",
                        verbose_name="phase",
                    ),
                ),
                (
                    "tournoi",
                    models.ForeignKey(
                        on_delete=deletion.CASCADE,
                        related_name="matchs",
                        to="tournois.tournoi",
                        verbose_name="tournoi",
                    ),
                ),
            ],
            options={"verbose_name": "match", "ordering": ["numero"]},
        ),
        migrations.CreateModel(
            name="Manche",
            fields=[
                ("id", cle()),
                ("ordre", models.PositiveSmallIntegerField(verbose_name="ordre")),
                ("score_a", models.PositiveSmallIntegerField(blank=True, null=True, verbose_name="score A")),
                ("score_b", models.PositiveSmallIntegerField(blank=True, null=True, verbose_name="score B")),
                ("personnage_a", models.CharField(blank=True, max_length=40, verbose_name="personnage A")),
                ("personnage_b", models.CharField(blank=True, max_length=40, verbose_name="personnage B")),
                ("vainqueur", models.CharField(max_length=1, verbose_name="vainqueur")),
                (
                    "match",
                    models.ForeignKey(
                        on_delete=deletion.CASCADE,
                        related_name="manches_jouees",
                        to="matchs.match",
                        verbose_name="match",
                    ),
                ),
            ],
            options={"verbose_name": "manche", "ordering": ["ordre"]},
        ),
        migrations.CreateModel(
            name="ClassementFinal",
            fields=[
                ("id", cle()),
                ("de", models.PositiveSmallIntegerField(verbose_name="place, de")),
                ("a", models.PositiveSmallIntegerField(verbose_name="place, à")),
                (
                    "epreuve",
                    models.ForeignKey(
                        on_delete=deletion.CASCADE,
                        related_name="classement",
                        to="tournois.tournoijeu",
                        verbose_name="épreuve",
                    ),
                ),
                (
                    "inscription",
                    models.ForeignKey(
                        on_delete=deletion.PROTECT,
                        related_name="places",
                        to="inscriptions.inscription",
                        verbose_name="inscription",
                    ),
                ),
            ],
            options={
                "verbose_name": "place finale",
                "verbose_name_plural": "classement final",
                "ordering": ["de", "inscription_id"],
            },
        ),
        migrations.CreateModel(
            name="TirageAuSort",
            fields=[
                ("id", cle()),
                ("groupe", models.PositiveSmallIntegerField(verbose_name="poule")),
                ("rang", models.PositiveSmallIntegerField(verbose_name="rang")),
                (
                    "inscription",
                    models.ForeignKey(
                        on_delete=deletion.PROTECT,
                        related_name="+",
                        to="inscriptions.inscription",
                        verbose_name="inscription",
                    ),
                ),
                (
                    "phase",
                    models.ForeignKey(
                        on_delete=deletion.CASCADE,
                        related_name="tirages",
                        to="matchs.phase",
                        verbose_name="phase",
                    ),
                ),
            ],
            options={"verbose_name": "tirage au sort", "verbose_name_plural": "tirages au sort"},
        ),
        migrations.CreateModel(
            name="Disqualification",
            fields=[
                ("id", cle()),
                ("le", models.DateTimeField(default=timezone.now, verbose_name="le")),
                ("epargnees", models.JSONField(default=list, verbose_name="phases épargnées")),
                (
                    "inscription",
                    models.OneToOneField(
                        on_delete=deletion.CASCADE,
                        related_name="disqualification",
                        to="inscriptions.inscription",
                        verbose_name="inscription",
                    ),
                ),
            ],
            options={"verbose_name": "disqualification"},
        ),
        migrations.CreateModel(
            name="Correction",
            fields=[
                ("id", cle()),
                ("le", models.DateTimeField(default=timezone.now, verbose_name="le")),
                ("motif", models.CharField(blank=True, max_length=300, verbose_name="motif")),
                ("avant", models.JSONField(verbose_name="ancien résultat")),
                ("effaces", models.JSONField(default=list, verbose_name="numéros des matchs effacés")),
                (
                    "match",
                    models.ForeignKey(
                        on_delete=deletion.CASCADE,
                        related_name="corrections",
                        to="matchs.match",
                        verbose_name="match",
                    ),
                ),
            ],
            options={"verbose_name": "correction", "ordering": ["le", "pk"]},
        ),
        migrations.AddConstraint(
            model_name="phase",
            constraint=models.UniqueConstraint(fields=("epreuve", "ordre"), name="matchs_phase_ordre_unique"),
        ),
        migrations.AddConstraint(
            model_name="phase",
            constraint=models.CheckConstraint(
                condition=models.Q(("ordre__gte", 1), ("ordre__lte", 3)), name="matchs_phase_ordre_borne"
            ),
        ),
        migrations.AddConstraint(
            model_name="phase",
            constraint=models.CheckConstraint(
                condition=models.Q(("format__in", ["poules", "championnat", "simple", "double"])),
                name="matchs_phase_format_connu",
            ),
        ),
        migrations.AddConstraint(
            model_name="phase",
            constraint=models.CheckConstraint(
                condition=models.Q(("etat__in", ["a-tirer", "en-cours", "a-departager", "finie"])),
                name="matchs_phase_etat_connu",
            ),
        ),
        migrations.AddConstraint(
            model_name="match",
            constraint=models.UniqueConstraint(fields=("tournoi", "numero"), name="matchs_numero_unique"),
        ),
        migrations.AddConstraint(
            model_name="match",
            constraint=models.UniqueConstraint(fields=("phase", "cle"), name="matchs_cle_unique"),
        ),
        migrations.AddConstraint(
            model_name="match",
            constraint=models.CheckConstraint(
                condition=models.Q(("etat__in", ["a-venir", "en-direct", "termine", "annule", "exempte"])),
                name="matchs_etat_connu",
            ),
        ),
        migrations.AddConstraint(
            model_name="match",
            constraint=models.CheckConstraint(
                condition=models.Q(("vainqueur__in", ("", "a", "b"))), name="matchs_vainqueur_connu"
            ),
        ),
        migrations.AddConstraint(
            model_name="match",
            constraint=models.CheckConstraint(
                condition=models.Q(("forfait__in", ("", "a", "b", "double"))), name="matchs_forfait_connu"
            ),
        ),
        migrations.AddConstraint(
            model_name="manche",
            constraint=models.UniqueConstraint(fields=("match", "ordre"), name="matchs_manche_unique"),
        ),
        migrations.AddConstraint(
            model_name="manche",
            constraint=models.CheckConstraint(
                condition=models.Q(("vainqueur__in", ("a", "b"))), name="matchs_manche_vainqueur"
            ),
        ),
        migrations.AddConstraint(
            model_name="classementfinal",
            constraint=models.UniqueConstraint(fields=("epreuve", "inscription"), name="matchs_classement_unique"),
        ),
        migrations.AddConstraint(
            model_name="classementfinal",
            constraint=models.CheckConstraint(
                condition=models.Q(("de__lte", models.F("a"))), name="matchs_classement_places"
            ),
        ),
        migrations.AddConstraint(
            model_name="tirageausort",
            constraint=models.UniqueConstraint(fields=("phase", "inscription"), name="matchs_tirage_unique"),
        ),
    ]
