import django.db.models.deletion
from django.contrib.postgres.operations import BtreeGistExtension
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
ROLES = [("joueur", "Joueur"), ("manager", "Manager"), ("entraineur", "Entraîneur")]

# Deux passages se chevauchent si chacun commence avant la fin de l'autre. Un passage d'un seul mois est un point,
# et non un intervalle vide : placé à l'intérieur d'un autre, il est refusé.
SANS_CHEVAUCHEMENT = """
ALTER TABLE teams_passage ADD CONSTRAINT teams_passages_sans_chevauchement EXCLUDE USING gist (
  joueur_id WITH =, team_id WITH =, role WITH =, (COALESCE(jeu_id, 0)) WITH =,
  (tsrange(entree::timestamp, sortie::timestamp, CASE WHEN sortie = entree THEN '[]' ELSE '()' END)) WITH &&
);
"""


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ("joueurs", "0002_fiche"),
        ("jeux", "0001_initial"),
        ("associations", "0001_initial"),
        ("images", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="Team",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("nom", models.CharField(max_length=60, verbose_name="nom")),
                ("tag", models.CharField(max_length=5, verbose_name="tag")),
                ("slug", models.SlugField(max_length=80, unique=True, verbose_name="identifiant d'adresse")),
                ("ville", models.CharField(max_length=60, verbose_name="ville")),
                ("departement", models.CharField(choices=DEPARTEMENTS, max_length=10, verbose_name="département")),
                ("creation", models.DateField(blank=True, null=True, verbose_name="création")),
                (
                    "association",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="teams",
                        to="associations.association",
                        verbose_name="association affiliée",
                    ),
                ),
                (
                    "logo",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="+",
                        to="images.image",
                        verbose_name="logo",
                    ),
                ),
            ],
            options={"verbose_name": "team", "ordering": ["nom", "slug"]},
        ),
        migrations.CreateModel(
            name="JeuDeLaTeam",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("ordre", models.PositiveSmallIntegerField(verbose_name="ordre")),
                (
                    "jeu",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="listes_teams",
                        to="jeux.jeu",
                        verbose_name="jeu",
                    ),
                ),
                (
                    "team",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE, related_name="jeux", to="teams.team"
                    ),
                ),
            ],
            options={
                "verbose_name": "jeu d'une team",
                "verbose_name_plural": "jeux d'une team",
                "ordering": ["ordre", "pk"],
            },
        ),
        migrations.CreateModel(
            name="Passage",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("role", models.CharField(choices=ROLES, max_length=10, verbose_name="rôle")),
                ("capitaine", models.BooleanField(default=False, verbose_name="capitaine")),
                ("entree", models.DateField(verbose_name="entrée")),
                ("sortie", models.DateField(blank=True, null=True, verbose_name="sortie")),
                (
                    "jeu",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="+",
                        to="jeux.jeu",
                        verbose_name="jeu",
                    ),
                ),
                (
                    "joueur",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="passages",
                        to="joueurs.joueur",
                        verbose_name="joueur",
                    ),
                ),
                (
                    "team",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="passages",
                        to="teams.team",
                        verbose_name="team",
                    ),
                ),
            ],
            options={"verbose_name": "passage"},
        ),
        migrations.AddConstraint(
            model_name="team",
            constraint=models.CheckConstraint(condition=models.Q(("nom", ""), _negated=True), name="teams_nom_rempli"),
        ),
        migrations.AddConstraint(
            model_name="team",
            constraint=models.CheckConstraint(
                condition=models.Q(("slug", ""), _negated=True), name="teams_slug_rempli"
            ),
        ),
        migrations.AddConstraint(
            model_name="team",
            constraint=models.CheckConstraint(
                condition=models.Q(("ville", ""), _negated=True), name="teams_ville_remplie"
            ),
        ),
        migrations.AddConstraint(
            model_name="team",
            constraint=models.CheckConstraint(
                condition=models.Q(("departement__in", [cle for cle, _ in DEPARTEMENTS])),
                name="teams_departement_connu",
            ),
        ),
        migrations.AddConstraint(
            model_name="team",
            constraint=models.CheckConstraint(
                condition=models.Q(("tag__regex", "^[A-Z0-9]{2,5}$")), name="teams_tag_forme"
            ),
        ),
        migrations.AddConstraint(
            model_name="team",
            constraint=models.UniqueConstraint(fields=("tag",), name="teams_tag_unique"),
        ),
        migrations.AddConstraint(
            model_name="team",
            constraint=models.CheckConstraint(
                condition=models.Q(("creation__isnull", True), ("creation__day", 1), _connector="OR"),
                name="teams_creation_au_mois",
            ),
        ),
        migrations.AddConstraint(
            model_name="jeudelateam",
            constraint=models.UniqueConstraint(fields=("team", "jeu"), name="teams_jeu_une_fois"),
        ),
        migrations.AddConstraint(
            model_name="passage",
            constraint=models.CheckConstraint(
                condition=models.Q(("role__in", [cle for cle, _ in ROLES])), name="teams_role_connu"
            ),
        ),
        migrations.AddConstraint(
            model_name="passage",
            constraint=models.CheckConstraint(
                condition=models.Q(models.Q(("role", "joueur"), _negated=True), ("jeu__isnull", False), _connector="OR"),
                name="teams_joueur_avec_jeu",
            ),
        ),
        migrations.AddConstraint(
            model_name="passage",
            constraint=models.CheckConstraint(
                condition=models.Q(("capitaine", False), ("role", "joueur"), _connector="OR"),
                name="teams_capitaine_joueur",
            ),
        ),
        migrations.AddConstraint(
            model_name="passage",
            constraint=models.CheckConstraint(condition=models.Q(("entree__day", 1)), name="teams_entree_au_mois"),
        ),
        migrations.AddConstraint(
            model_name="passage",
            constraint=models.CheckConstraint(
                condition=models.Q(("sortie__isnull", True), ("sortie__day", 1), _connector="OR"),
                name="teams_sortie_au_mois",
            ),
        ),
        migrations.AddConstraint(
            model_name="passage",
            constraint=models.CheckConstraint(
                condition=models.Q(
                    ("sortie__isnull", True), ("sortie__gte", models.F("entree")), _connector="OR"
                ),
                name="teams_sortie_apres_entree",
            ),
        ),
        migrations.AddConstraint(
            model_name="passage",
            constraint=models.UniqueConstraint(
                condition=models.Q(("capitaine", True), ("sortie__isnull", True)),
                fields=("team", "jeu"),
                name="teams_un_capitaine",
            ),
        ),
        BtreeGistExtension(),
        migrations.RunSQL(
            SANS_CHEVAUCHEMENT,
            "ALTER TABLE teams_passage DROP CONSTRAINT teams_passages_sans_chevauchement;",
        ),
    ]
