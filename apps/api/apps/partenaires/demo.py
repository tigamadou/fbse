"""Partenaires fictifs : le dépôt est public, aucune organisation réelle n'y est nommée."""

from apps.partenaires.models import Partenaire

# nom, chemin sous example.org : dans l'ordre d'affichage
PARTENAIRES = [
    ("Ministère de tutelle (démo)", "tutelle"),
    ("Comité sportif (démo)", "comite"),
    ("Instance internationale (démo)", "instance"),
    ("Confédération régionale (démo)", "confederation"),
    ("Opérateur mobile (démo)", "operateur"),
    ("Équipementier (démo)", "equipementier"),
]


def charger() -> None:
    for ordre, (nom, chemin) in enumerate(PARTENAIRES, start=1):
        Partenaire.objects.update_or_create(nom=nom, defaults={"ordre": ordre, "lien": f"https://example.org/{chemin}"})
