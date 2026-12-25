"""Les joueurs déjà en base reçoivent leur lien « j » (spec 3b, § 10).

Modèles historiques seulement : unicité, forme et permanence des liens sont tenues par la base, et rien n'est modifié.
"""

from django.db import migrations
from django.db.backends.base.schema import BaseDatabaseSchemaEditor
from django.db.migrations.state import StateApps

from apps.joueurs.liens import code_souhaite
from apps.liens.services import tirer_code


def creer(apps: StateApps, schema_editor: BaseDatabaseSchemaEditor) -> None:
    Joueur, Lien = apps.get_model("joueurs", "Joueur"), apps.get_model("liens", "Lien")
    for joueur in Joueur.objects.order_by("pk"):
        cible = str(joueur.pk)
        if Lien.objects.filter(prefixe="j", cible=cible).exists():
            continue
        code = code_souhaite(joueur.slug)
        while code is None or Lien.objects.filter(prefixe="j", code=code).exists():
            code = tirer_code()
        Lien.objects.create(prefixe="j", code=code, cible=cible)


class Migration(migrations.Migration):

    dependencies = [("joueurs", "0002_fiche"), ("liens", "0002_permanence")]

    operations = [migrations.RunPython(creer, migrations.RunPython.noop)]
