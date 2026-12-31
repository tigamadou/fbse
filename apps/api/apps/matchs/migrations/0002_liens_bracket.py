"""Chaque lien « t » donne son code au lien « b » du même tournoi. Un lien ne se supprime pas : rien à défaire."""

from typing import Any

from django.db import migrations


def reprendre(apps: Any, schema_editor: Any) -> None:
    liens = apps.get_model("liens", "Lien").objects.using(schema_editor.connection.alias)
    for lien in liens.filter(prefixe="t").order_by("pk"):
        liens.get_or_create(prefixe="b", code=lien.code, defaults={"cible": lien.cible})


class Migration(migrations.Migration):
    dependencies = [
        ("matchs", "0001_initial"),
        ("liens", "0002_permanence"),
        ("tournois", "0006_direct_correction_tirage"),
    ]

    operations = [migrations.RunPython(reprendre, migrations.RunPython.noop)]
