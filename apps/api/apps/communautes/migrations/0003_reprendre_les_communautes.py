"""Donne à chaque communauté d'avant son jeu en liste et son département (spec 3c, § 6).

Les anciennes plateformes, sans adresse, ne deviennent pas des liens.

Le retour arrière rend à chaque ligne son premier jeu. Il perd le reste de ce que le schéma d'avant ne porte pas :
autres jeux, liens, plateformes, département.
"""

from django.db import migrations
from django.db.backends.base.schema import BaseDatabaseSchemaEditor
from django.db.migrations.state import StateApps

# Figée : la migration ne dépend pas de la liste du code
DEPARTEMENTS = {"Cotonou": "littoral", "Parakou": "borgou", "Abomey": "zou", "Porto-Novo": "oueme"}


def reprendre(apps: StateApps, schema_editor: BaseDatabaseSchemaEditor) -> None:
    Communaute = apps.get_model("communautes", "Communaute")
    JeuDeLaCommunaute = apps.get_model("communautes", "JeuDeLaCommunaute")
    communautes = list(Communaute.objects.order_by("slug"))

    # Avant la première écriture : le message nomme toutes les lignes à corriger
    inconnues = [
        f"{communaute.slug} ({communaute.ville})"
        for communaute in communautes
        if communaute.ville.strip() and communaute.ville.strip() not in DEPARTEMENTS
    ]
    if inconnues:
        raise RuntimeError(
            f"Communautés sans département connu : {', '.join(inconnues)}. "
            "Corriger la ville ou supprimer la ligne, puis relancer la migration."
        )

    for communaute in communautes:
        JeuDeLaCommunaute.objects.create(communaute=communaute, jeu_id=communaute.jeu_id, ordre=0)
        communaute.ville = communaute.ville.strip()
        communaute.departement = DEPARTEMENTS.get(communaute.ville, "")
        communaute.save(update_fields=["ville", "departement"])


def rendre_le_jeu(apps: StateApps, schema_editor: BaseDatabaseSchemaEditor) -> None:
    Communaute = apps.get_model("communautes", "Communaute")
    JeuDeLaCommunaute = apps.get_model("communautes", "JeuDeLaCommunaute")
    # Du dernier au premier : la dernière écriture de chaque communauté est son premier jeu
    for liste in JeuDeLaCommunaute.objects.order_by("-ordre", "-pk"):
        Communaute.objects.filter(pk=liste.communaute_id).update(jeu_id=liste.jeu_id)


class Migration(migrations.Migration):
    dependencies = [("communautes", "0002_enrichie")]

    operations = [migrations.RunPython(reprendre, rendre_le_jeu)]
