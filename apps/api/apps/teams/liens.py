"""Liens courts des teams, préfixe « e » (voir `apps.liens.contrat`). La cible est la clé de la team."""

import re

from apps.liens.contrat import Contenu, Indisponible, Texte

PREFIXE = "e"


def trouver(cible: str) -> Contenu | Indisponible:
    from apps.teams.models import Team

    team = None
    if re.fullmatch("[0-9]{1,18}", cible):
        team = Team.objects.filter(pk=cible).first()
    if team is None:
        return Indisponible.NON_PUBLIE

    texte = Texte(titre=team.nom, surtitre="Team")
    return Contenu(page=f"/teams/{team.slug}", fr=texte, en=texte)
