"""Liens courts des sélections, préfixe « s » (voir `apps.liens.contrat`). La cible est la clé de la sélection."""

import re

from apps.liens.contrat import Contenu, Indisponible, Texte

PREFIXE = "s"

CATEGORIES_EN = {"open": "Open", "feminin": "Women", "jeunes": "Youth"}


def trouver(cible: str) -> Contenu | Indisponible:
    from apps.selections.models import Selection

    selection = None
    if re.fullmatch("[0-9]{1,18}", cible):
        selection = Selection.objects.select_related("jeu").filter(pk=cible).first()
    if selection is None or (selection.etat == Selection.Etat.RETIREE and selection.publiee_le is not None):
        return Indisponible.SUPPRIME
    if selection.etat != Selection.Etat.PUBLIEE:
        return Indisponible.NON_PUBLIE

    return Contenu(
        page=f"/selections/{selection.slug}",
        fr=Texte(titre=str(selection), surtitre="Sélection nationale"),
        en=Texte(titre=f"{selection.jeu.nom} — {CATEGORIES_EN[selection.categorie]}", surtitre="National team"),
    )
