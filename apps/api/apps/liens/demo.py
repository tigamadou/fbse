from apps.liens.services import creer_lien


def charger() -> None:
    """Un lien par état : publié, non publié et supprimé. Relançable."""
    for code, cible in (("otk3", "open-national"), ("prive", "brouillon"), ("retire", "retire")):
        creer_lien("d", cible, code)
