from django.db import migrations, models

DEPARTEMENTS = [
    "",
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
]


class Migration(migrations.Migration):
    dependencies = [("communautes", "0003_reprendre_les_communautes")]

    operations = [
        migrations.RemoveConstraint(model_name="communaute", name="communautes_plateformes_connues"),
        migrations.RemoveConstraint(model_name="communaute", name="communautes_plateformes_liste"),
        migrations.RemoveField(model_name="communaute", name="jeu"),
        migrations.RemoveField(model_name="communaute", name="plateformes"),
        migrations.AddConstraint(
            model_name="communaute",
            constraint=models.CheckConstraint(
                condition=models.Q(("departement__in", DEPARTEMENTS)), name="communautes_departement_connu"
            ),
        ),
        migrations.AddConstraint(
            model_name="communaute",
            constraint=models.CheckConstraint(
                condition=models.Q(
                    models.Q(("departement", ""), ("ville", "")),
                    models.Q(models.Q(("ville", ""), _negated=True), models.Q(("departement", ""), _negated=True)),
                    _connector="OR",
                ),
                name="communautes_ville_et_departement",
            ),
        ),
        migrations.AddConstraint(
            model_name="communaute",
            constraint=models.CheckConstraint(
                condition=models.Q(("type__in", ["joueurs", "feminine", "scolaire"])), name="communautes_type_connu"
            ),
        ),
    ]
