"""La version 0.2 (spec 3b, § 13) : la 0.1, à quatre modifications près."""

from copy import deepcopy
from pathlib import Path
from typing import Any

import pytest

from apps.legal.redaction import Texte, lire

CONTENUS = Path(__file__).parent.parent / "contenus"

CHANGEMENTS: dict[str, dict[str, Any]] = {
    "fr": {
        "point": (
            "pour les joueurs de l'annuaire, leur pseudo et, selon les cas, leur photo, leur département, leurs jeux, "
            "leurs identifiants de jeu et leurs passages en team ;"
        ),
        "paragraphe": [
            {
                "texte": "Les joueurs sont présentés sous leur pseudo, pas sous leur nom civil. Leur profil peut "
                "apparaître dans les moteurs de recherche. Un joueur peut demander la correction ou le retrait de son "
                "profil par le "
            },
            {"texte": "formulaire de contact", "lien": "/contact"},
            {
                "texte": ". Une photo retirée peut rester accessible à qui en a gardé l'adresse ; la demande peut aussi "
                "porter sur sa suppression. Des règles plus strictes s'appliquent aux mineurs : voir la page "
            },
            {"texte": "Protection des mineurs", "lien": "/protection-des-mineurs"},
            {"texte": "."},
        ],
        "introduction": (
            "Des joueurs présentés ou comptés sur ce site peuvent avoir moins de 18 ans. Cette page explique ce que le "
            "site montre d'eux, et comment signaler un problème."
        ),
        "mineurs": (
            "Un joueur mineur n'a pas de profil public et n'apparaît pas dans l'annuaire des joueurs. Sur la page de sa "
            "team, il est compté dans l'effectif sans être nommé."
        ),
    },
    "en": {
        "point": (
            "for players in the directory, their gamer tag and, depending on the case, their photo, their department, "
            "their games, their game IDs and their team history;"
        ),
        "paragraphe": [
            {
                "texte": "Players are presented under their gamer tag, not their legal name. Their profile may appear "
                "in search engines. A player may ask for their profile to be corrected or removed through the "
            },
            {"texte": "contact form", "lien": "/contact"},
            {
                "texte": ". A removed photo may remain accessible to anyone who kept its address; the request may also "
                "cover deleting it. Stricter rules apply to minors: see the "
            },
            {"texte": "Protection of minors", "lien": "/protection-des-mineurs"},
            {"texte": " page."},
        ],
        "introduction": (
            "Players featured or counted on this site may be under 18. This page explains what the site shows about "
            "them, and how to report a problem."
        ),
        "mineurs": (
            "A player who is a minor has no public profile and does not appear in the player directory. On their "
            "team's page, they are counted in the roster without being named."
        ),
    },
}


def textes(nom: str) -> list[Texte]:
    return lire((CONTENUS / f"{nom}.md").read_text(encoding="utf-8"))


def corps(texte: Texte, cle: str) -> Any:
    return next(article["corps"] for article in texte.articles if article["cle"] == cle)


@pytest.mark.parametrize("langue", ["fr", "en"])
def test_seules_les_modifications_du_paragraphe_13(langue: str) -> None:
    changements = CHANGEMENTS[langue]
    confidentialite, mineurs = deepcopy(textes(langue)[2:])
    personnes = corps(confidentialite, "personnes-presentees")
    # Avant le dernier point, les personnes des actualités
    personnes[1]["elements"].insert(-1, [{"texte": changements["point"]}])
    personnes[2] = {"type": "paragraphe", "texte": changements["paragraphe"]}
    corps(mineurs, "ce-que-le-site-publie").append(
        {"type": "paragraphe", "texte": [{"texte": changements["mineurs"]}]}
    )

    assert textes(f"{langue}-0.2") == [
        confidentialite,
        Texte(mineurs.titre, changements["introduction"], mineurs.articles),
    ]
