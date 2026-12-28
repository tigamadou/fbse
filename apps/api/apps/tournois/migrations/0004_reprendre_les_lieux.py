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


def rendre(apps: StateApps, schema_editor: BaseDatabaseSchemaEditor) -> None:
    """Retour : le schéma d'avant n'affiche que le texte, et la remontée refuse un lieu vide."""
    Tournoi = apps.get_model("tournois", "Tournoi")
    longueur = Tournoi._meta.get_field("lieu_fr").max_length
    for tournoi in Tournoi.objects.filter(lieu_accueil__isnull=False).select_related("lieu_accueil"):
        # Nom et ville peuvent dépasser ensemble la colonne
        texte = f"{tournoi.lieu_accueil.nom}, {tournoi.lieu_accueil.ville}"[:longueur]
        Tournoi.objects.filter(pk=tournoi.pk).update(lieu_fr=texte, lieu_en=texte)
    # La montée reconnaît « En ligne »
    Tournoi.objects.filter(en_ligne=True).update(lieu_fr="En ligne", lieu_en="Online")


class Migration(migrations.Migration):
    dependencies = [("tournois", "0003_enrichi")]

    operations = [migrations.RunPython(reprendre, rendre)]
