"""Donne à chaque communauté d'avant son jeu en liste et son département (spec 3c, § 6).

Les anciennes plateformes, sans adresse, ne deviennent pas des liens.

Retour arrière jusqu'à 0002 (ou 0003) : jeux, départements, liens et autres champs restent, et la reprise se rejoue.
Les plateformes, retirées par 0004, reviennent vides.

Retour arrière jusqu'à 0001 : chaque ligne garde son nom, son sigle, son adresse, sa ville, ses membres, son image et
reprend son premier jeu. Sont perdus :
- les autres jeux et l'ordre des jeux ;
- les liens de jonction, adresses, précisions et dates de contrôle comprises ;
- le département, redéduit de la ville à la remontée : une ville hors des quatre ci-dessous l'arrête ;
- la publication : à la remontée, une communauté dépubliée redevient publique ;
- le type (redevient « joueurs »), les présentations, l'année de création et le lieu habituel.
Une communauté sans aucun jeu, que le service interdit, bloque ce retour.

Tout retour sous 0004 défait aussi « tournois 0002 » : les rattachements des tournois, à un lieu comme à une
communauté, sont perdus.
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

    # Avant la première écriture : le message nomme toutes les lignes à corriger. Un département déjà posé, par un
    # premier passage avant un retour arrière, est gardé
    inconnues = [
        f"{communaute.slug} ({communaute.ville})"
        for communaute in communautes
        if not communaute.departement and communaute.ville.strip() and communaute.ville.strip() not in DEPARTEMENTS
    ]
    if inconnues:
        raise RuntimeError(
            f"Communautés sans département connu : {', '.join(inconnues)}. "
            "Corriger la ville ou supprimer la ligne, puis relancer la migration."
        )

    for communaute in communautes:
        # Après un retour arrière, la liste existe déjà
        if communaute.jeu_id is not None:
            JeuDeLaCommunaute.objects.get_or_create(
                communaute=communaute, jeu_id=communaute.jeu_id, defaults={"ordre": 0}
            )
        communaute.ville = communaute.ville.strip()
        communaute.departement = communaute.departement or DEPARTEMENTS.get(communaute.ville, "")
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
