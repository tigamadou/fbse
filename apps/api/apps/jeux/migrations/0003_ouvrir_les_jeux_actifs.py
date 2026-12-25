"""Les jeux déjà actifs sont tenus pour ouverts (spec 3a, § 5) : date d'ouverture et lien « g ».

Modèles historiques seulement : unicité, forme et permanence des liens sont tenues par la base, et rien n'est modifié.
"""

from django.db import migrations
from django.db.backends.base.schema import BaseDatabaseSchemaEditor
from django.db.migrations.state import StateApps
from django.utils import timezone

from apps.jeux.liens import code_souhaite
from apps.liens.services import tirer_code


def ouvrir(apps: StateApps, schema_editor: BaseDatabaseSchemaEditor) -> None:
    Jeu, Lien = apps.get_model("jeux", "Jeu"), apps.get_model("liens", "Lien")
    maintenant = timezone.now()
    for jeu in Jeu.objects.filter(actif=True, ouvert_le=None).order_by("ordre", "nom", "pk"):
        jeu.ouvert_le = maintenant
        jeu.save(update_fields=["ouvert_le"])
        cible = str(jeu.pk)
        if Lien.objects.filter(prefixe="g", cible=cible).exists():
            continue
        code = code_souhaite(jeu.code)
        while code is None or Lien.objects.filter(prefixe="g", code=code).exists():
            code = tirer_code()
        Lien.objects.create(prefixe="g", code=code, cible=cible)


class Migration(migrations.Migration):

    dependencies = [("jeux", "0002_fiche"), ("liens", "0002_permanence")]

    operations = [migrations.RunPython(ouvrir, migrations.RunPython.noop)]
