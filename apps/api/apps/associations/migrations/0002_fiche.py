"""Publication, département, présentation et contact (spec 3c, § 7) ; les lignes en base sont conservées."""

from django.db import migrations, models

DEPARTEMENTS = {
    "Abomey-Calavi": "atlantique",
    "Cotonou": "littoral",
    "Parakou": "borgou",
    "Ouidah": "atlantique",
    "Porto-Novo": "oueme",
    "Natitingou": "atacora",
}

CHOIX = [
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


def deduire_les_departements(apps, schema_editor):
    associations = apps.get_model("associations", "Association").objects
    inconnues = []
    for association in associations.order_by("slug"):
        departement = DEPARTEMENTS.get(" ".join(association.ville.split()))
        if departement is None:
            inconnues.append(f"{association.slug} (ville « {association.ville} »)")
        else:
            associations.filter(pk=association.pk).update(departement=departement)
    if inconnues:
        raise RuntimeError(
            f"Département introuvable pour : {', '.join(inconnues)}. Corriger la ville, puis relancer la migration."
        )


class Migration(migrations.Migration):

    dependencies = [("associations", "0001_initial")]

    operations = [
        migrations.AddField(
            model_name="association",
            name="publiee",
            field=models.BooleanField(default=True, verbose_name="publiée"),
        ),
        migrations.AddField(
            model_name="association",
            name="departement",
            field=models.CharField(blank=True, default="", max_length=10, verbose_name="département"),
        ),
        migrations.AddField(
            model_name="association",
            name="presentation_fr",
            field=models.CharField(blank=True, max_length=600, verbose_name="présentation"),
        ),
        migrations.AddField(
            model_name="association",
            name="presentation_en",
            field=models.CharField(blank=True, max_length=600, verbose_name="présentation (anglais)"),
        ),
        migrations.AddField(
            model_name="association",
            name="telephone",
            field=models.CharField(blank=True, max_length=30, verbose_name="téléphone"),
        ),
        migrations.AddField(
            model_name="association",
            name="courriel",
            field=models.EmailField(blank=True, max_length=254, verbose_name="e-mail"),
        ),
        migrations.AddField(
            model_name="association",
            name="site",
            field=models.URLField(blank=True, verbose_name="site web"),
        ),
        migrations.RunPython(deduire_les_departements, migrations.RunPython.noop),
        migrations.AlterField(
            model_name="association",
            name="departement",
            field=models.CharField(choices=CHOIX, max_length=10, verbose_name="département"),
        ),
        migrations.AddConstraint(
            model_name="association",
            constraint=models.CheckConstraint(
                condition=models.Q(("departement__in", [cle for cle, _ in CHOIX])),
                name="associations_departement_connu",
            ),
        ),
        migrations.AddConstraint(
            model_name="association",
            constraint=models.CheckConstraint(
                condition=models.Q(("site", ""), ("site__regex", "^https?://"), _connector="OR"),
                name="associations_site_web",
            ),
        ),
    ]
