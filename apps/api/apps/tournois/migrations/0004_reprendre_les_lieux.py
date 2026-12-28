"""Reprise des lieux (spec 4a, § 5) : le rattachement l'emporte sur le texte, « En ligne » devient un champ."""

from django.db import migrations
from django.db.backends.base.schema import BaseDatabaseSchemaEditor
from django.db.migrations.state import StateApps


def reprendre(apps: StateApps, schema_editor: BaseDatabaseSchemaEditor) -> None:
    Tournoi = apps.get_model("tournois", "Tournoi")
    # Le rattachement l'emporte, même si le texte disait « En ligne »
    Tournoi.objects.filter(lieu_accueil__isnull=False).update(lieu_fr="", lieu_en="")

    libres = Tournoi.objects.filter(lieu_accueil__isnull=True)
    en_ligne = [pk for pk, lieu in libres.values_list("pk", "lieu_fr") if lieu.strip().casefold() == "en ligne"]
    libres.filter(pk__in=en_ligne).update(en_ligne=True, lieu_fr="", lieu_en="")

    restants = libres.filter(en_ligne=False).values_list("slug", "lieu_fr")
    sans_lieu = sorted(slug for slug, lieu in restants if not lieu.strip())
    if sans_lieu:
        raise RuntimeError(
            f"Tournois sans lieu : {', '.join(sans_lieu)}. Saisir un lieu puis relancer la migration."
        )


class Migration(migrations.Migration):
    dependencies = [("tournois", "0003_enrichi")]

    operations = [migrations.RunPython(reprendre, migrations.RunPython.noop)]
