"""Contrat des liens courts : ce que chaque app remplit dans `apps/<domaine>/liens.py`.

    PREFIXE: str                                   # une lettre a-z, unique dans le projet
    def trouver(cible: str) -> Contenu | Indisponible: ...

`cible` est l'identifiant stable du contenu dans son app, jamais son slug. `trouver` rend `SUPPRIME` pour une cible qui
n'existe plus et `NON_PUBLIE` pour un brouillon, sans aucun texte. Les modèles s'importent dans la fonction : le module
peut être chargé avant eux. Rien d'autre à déclarer, le module est découvert comme les routes.
"""

from dataclasses import dataclass
from enum import StrEnum


class Indisponible(StrEnum):
    NON_PUBLIE = "non_publie"
    SUPPRIME = "supprime"


@dataclass(frozen=True, kw_only=True)
class Texte:
    titre: str
    surtitre: str


@dataclass(frozen=True, kw_only=True)
class Contenu:
    """Contenu publié."""

    # Chemin interne sans langue : une seule « / » en tête, puis seulement A-Z a-z 0-9 . _ ~ - / ? = & % #.
    # Tout autre caractère (lettre accentuée, espace, « : », « + », « , »…) s'écrit encodé en %xx, segment par segment
    # et valeur par valeur (`urllib.parse.quote(valeur, safe="")`) ; sinon le lien répond 404 et seul le journal le dit.
    page: str
    fr: Texte
    # None : tout le contenu est servi en français
    en: Texte | None = None
