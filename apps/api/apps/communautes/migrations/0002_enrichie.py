import django.db.models.deletion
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
SERVICES = [
    ("wa", "WhatsApp"),
    ("dc", "Discord"),
    ("tg", "Telegram"),
    ("fb", "Facebook"),
    ("tt", "TikTok"),
    ("ig", "Instagram"),
]


def _cle() -> models.BigAutoField:
    return models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")


class Migration(migrations.Migration):
    dependencies = [
        ("communautes", "0001_initial"),
        ("jeux", "0001_initial"),
        ("lieux", "0001_initial"),
    ]

    operations = [
        # Nullable jusqu'à son retrait en 0004 : au retour, la colonne renaît vide et 0003 la remplit
        migrations.AlterField(
            model_name="communaute",
            name="jeu",
            field=models.ForeignKey(
                null=True,
                on_delete=django.db.models.deletion.PROTECT,
                related_name="communautes",
                to="jeux.jeu",
                verbose_name="jeu",
            ),
        ),
        migrations.AddField(
            model_name="communaute",
            name="publiee",
            field=models.BooleanField(default=True, verbose_name="publiée"),
        ),
        migrations.AlterField(
            model_name="communaute",
            name="ville",
            field=models.CharField(blank=True, max_length=60, verbose_name="ville"),
        ),
        migrations.AddField(
            model_name="communaute",
            name="departement",
            field=models.CharField(blank=True, choices=DEPARTEMENTS, max_length=10, verbose_name="département"),
        ),
        migrations.AddField(
            model_name="communaute",
            name="type",
            field=models.CharField(
                choices=[
                    ("joueurs", "Joueurs"),
                    ("feminine", "Féminine"),
                    ("scolaire", "Scolaire et universitaire"),
                ],
                default="joueurs",
                max_length=10,
                verbose_name="type",
            ),
        ),
        migrations.AddField(
            model_name="communaute",
            name="presentation_fr",
            field=models.CharField(blank=True, max_length=600, verbose_name="présentation (français)"),
        ),
        migrations.AddField(
            model_name="communaute",
            name="presentation_en",
            field=models.CharField(blank=True, max_length=600, verbose_name="présentation (anglais)"),
        ),
        migrations.AddField(
            model_name="communaute",
            name="creation",
            field=models.PositiveSmallIntegerField(blank=True, null=True, verbose_name="année de création"),
        ),
        migrations.AddField(
            model_name="communaute",
            name="lieu_habituel",
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.PROTECT,
                related_name="communautes",
                to="lieux.lieu",
                verbose_name="lieu habituel",
            ),
        ),
        migrations.CreateModel(
            name="JeuDeLaCommunaute",
            fields=[
                ("id", _cle()),
                ("ordre", models.PositiveSmallIntegerField(verbose_name="ordre")),
                (
                    "communaute",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="jeux",
                        to="communautes.communaute",
                        verbose_name="communauté",
                    ),
                ),
                (
                    "jeu",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="listes_communautes",
                        to="jeux.jeu",
                        verbose_name="jeu",
                    ),
                ),
            ],
            options={
                "verbose_name": "jeu d'une communauté",
                "verbose_name_plural": "jeux d'une communauté",
                "ordering": ["ordre", "pk"],
                "constraints": [
                    models.UniqueConstraint(fields=("communaute", "jeu"), name="communautes_jeu_une_fois")
                ],
            },
        ),
        migrations.CreateModel(
            name="LienDeJonction",
            fields=[
                ("id", _cle()),
                ("service", models.CharField(choices=SERVICES, max_length=2, verbose_name="plateforme")),
                ("adresse", models.CharField(max_length=200, verbose_name="adresse")),
                ("precision_fr", models.CharField(blank=True, max_length=80, verbose_name="précision (français)")),
                ("precision_en", models.CharField(blank=True, max_length=80, verbose_name="précision (anglais)")),
                ("controle_le", models.DateField(blank=True, null=True, verbose_name="dernier contrôle")),
                ("ordre", models.PositiveSmallIntegerField(verbose_name="ordre")),
                (
                    "communaute",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="liens",
                        to="communautes.communaute",
                        verbose_name="communauté",
                    ),
                ),
            ],
            options={
                "verbose_name": "lien de jonction",
                "verbose_name_plural": "liens de jonction",
                "ordering": ["ordre", "pk"],
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(("service__in", ["wa", "dc", "tg", "fb", "tt", "ig"])),
                        name="communautes_service_connu",
                    ),
                    models.UniqueConstraint(
                        fields=("communaute", "service"), name="communautes_un_lien_par_plateforme"
                    ),
                ],
            },
        ),
    ]
