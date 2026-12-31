"""Les nouvelles versions : la précédente, aux seules modifications de sa spec près."""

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
                "texte": ". Une photo retirée peut rester accessible à qui en a gardé l'adresse ; la demande peut "
                "aussi porter sur sa suppression. Des règles plus strictes s'appliquent aux mineurs : voir la page "
            },
            {"texte": "Protection des mineurs", "lien": "/protection-des-mineurs"},
            {"texte": "."},
        ],
        "introduction": (
            "Des joueurs présentés ou comptés sur ce site peuvent avoir moins de 18 ans. Cette page explique ce que le "
            "site montre d'eux, et comment signaler un problème."
        ),
        "mineurs": (
            "Un joueur mineur n'a pas de profil public et n'apparaît pas dans l'annuaire des joueurs. Sur la page de "
            "sa team, il est compté dans l'effectif sans être nommé."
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
    corps(mineurs, "ce-que-le-site-publie").append({"type": "paragraphe", "texte": [{"texte": changements["mineurs"]}]})

    assert textes(f"{langue}-0.2") == [
        confidentialite,
        Texte(mineurs.titre, changements["introduction"], mineurs.articles),
    ]


# Spec 3b bis, § 9 : les deux points sur les joueurs et la première phrase du dernier paragraphe
CHANGEMENTS_0_3: dict[str, dict[str, str]] = {
    "fr": {
        "equipes": (
            "pour les joueurs des équipes nationales, leur pseudo et, selon les cas, leur nom, leur photo, leur rôle "
            "de capitaine, leur rang national, leur nombre de sélections et leurs résultats ;"
        ),
        "annuaire": (
            "pour les joueurs de l'annuaire, leur pseudo et, selon les cas, leur nom, leur photo, leur département, "
            "leurs jeux, leurs identifiants de jeu, leurs passages en team et le mois de leur entrée dans la base ;"
        ),
        "ancienne": "Les joueurs sont présentés sous leur pseudo, pas sous leur nom civil.",
        "nouvelle": (
            "Les joueurs majeurs peuvent être présentés sous leur pseudo et leur nom. Leurs coordonnées personnelles "
            "ne sont pas publiées."
        ),
    },
    "en": {
        "equipes": (
            "for national team players, their gamer tag and, depending on the case, their name, their photo, their "
            "role as captain, their national ranking, their number of selections and their results;"
        ),
        "annuaire": (
            "for players in the directory, their gamer tag and, depending on the case, their name, their photo, their "
            "department, their games, their game IDs, their team history and the month they were added to the database;"
        ),
        "ancienne": "Players are presented under their gamer tag, not their legal name.",
        "nouvelle": (
            "Players who are adults may be presented under their gamer tag and their name. Their personal contact "
            "details are not published."
        ),
    },
}


@pytest.mark.parametrize("langue", ["fr", "en"])
def test_seules_les_modifications_de_la_0_3(langue: str) -> None:
    changements = CHANGEMENTS_0_3[langue]
    confidentialite = deepcopy(textes(f"{langue}-0.2")[0])
    personnes = corps(confidentialite, "personnes-presentees")
    # Les deux points avant le dernier, celui des actualités
    points = personnes[1]["elements"]
    points[-3] = [{"texte": changements["equipes"]}]
    points[-2] = [{"texte": changements["annuaire"]}]
    debut = personnes[2]["texte"][0]
    assert debut["texte"].startswith(changements["ancienne"])
    debut["texte"] = changements["nouvelle"] + debut["texte"].removeprefix(changements["ancienne"])

    assert textes(f"{langue}-0.3") == [confidentialite]


# Spec 3c, § 12 : deux points et une phrase ajoutés, deux phrases et un paragraphe remplacés
CHANGEMENTS_0_4: dict[str, dict[str, Any]] = {
    "fr": {
        "points": [
            "pour les lieux de l'annuaire, le nom, le téléphone et l'adresse e-mail de leur responsable, avec son "
            "accord ;",
            "des photos de ces lieux, où des personnes peuvent apparaître ;",
        ],
        "ancienne": "Leurs coordonnées personnelles ne sont pas publiées.",
        "nouvelle": "Les coordonnées personnelles d'un joueur, majeur ou mineur, ne sont jamais publiées à ce titre.",
        "ancien_profil": "Leur profil peut apparaître dans les moteurs de recherche.",
        "nouveau_profil": "Le profil d'un joueur majeur peut apparaître dans les moteurs de recherche.",
        "retrait": (
            " Le responsable d'un lieu, ou une personne visible sur une photo, peut demander un retrait par le même "
            "formulaire."
        ),
        "liens": (
            "Les boutons de partage, les liens pour rejoindre une communauté et tous les liens vers d'autres sites "
            "(WhatsApp, Facebook, X, Telegram, Google Maps, OpenStreetMap…) ne transmettent rien tant que vous ne les "
            "ouvrez pas. Ensuite, les règles de ces services s'appliquent. Dans un groupe, votre numéro ou votre "
            "profil peut être visible des autres membres."
        ),
    },
    "en": {
        "points": [
            "for venues in the directory, the name, telephone number and e-mail address of their manager, with that "
            "person's consent;",
            "photos of these venues, in which people may appear;",
        ],
        "ancienne": "Their personal contact details are not published.",
        "nouvelle": (
            "A player's personal contact details, whether the player is an adult or a minor, are never published on "
            "that basis."
        ),
        "ancien_profil": "Their profile may appear in search engines.",
        "nouveau_profil": "The profile of an adult player may appear in search engines.",
        "retrait": (
            " The manager of a venue, or a person visible in a photo, may ask for removal through the same form."
        ),
        "liens": (
            "The share buttons, the links to join a community and all links to other sites (WhatsApp, Facebook, X, "
            "Telegram, Google Maps, OpenStreetMap…) send nothing until you open them. After that, the rules of those "
            "services apply. In a group, your number or your profile may be visible to other members."
        ),
    },
}


@pytest.mark.parametrize("langue", ["fr", "en"])
def test_seules_les_modifications_de_la_0_4(langue: str) -> None:
    changements = CHANGEMENTS_0_4[langue]
    confidentialite = deepcopy(textes(f"{langue}-0.3")[0])
    personnes = corps(confidentialite, "personnes-presentees")
    # Avant le dernier point, celui des actualités
    points = personnes[1]["elements"]
    points[-1:-1] = [[{"texte": point}] for point in changements["points"]]
    debut, fin = personnes[2]["texte"][0], personnes[2]["texte"][-1]
    assert changements["ancienne"] in debut["texte"]
    debut["texte"] = debut["texte"].replace(changements["ancienne"], changements["nouvelle"])
    assert changements["ancien_profil"] in debut["texte"]
    debut["texte"] = debut["texte"].replace(changements["ancien_profil"], changements["nouveau_profil"])
    fin["texte"] += changements["retrait"]
    corps(confidentialite, "cookies")[1] = {"type": "paragraphe", "texte": [{"texte": changements["liens"]}]}

    assert textes(f"{langue}-0.4") == [confidentialite]


# Spec 4a, § 12 : un point sur les tournois et un paragraphe sur les mineurs, ajoutés
CHANGEMENTS_0_5: dict[str, dict[str, str]] = {
    "fr": {
        "point": "la participation des joueurs aux tournois où ils sont inscrits en leur nom ;",
        "paragraphe": (
            "Dans un tournoi, la composition des teams n'est pas publiée. Une team qui n'avait pas assez de "
            "membres affichables pour ses titulaires n'est pas nommée : elle est seulement comptée. Un joueur "
            "mineur sans l'accord de son responsable légal n'est jamais nommé : inscrit en son nom, il est "
            "seulement compté."
        ),
    },
    "en": {
        "point": "players' participation in tournaments they enter in their own name;",
        "paragraphe": (
            "In a tournament, team line-ups are not published. A team that did not have enough members who can "
            "be shown to fill its starting places is not named: it is only counted. A minor player without the "
            "consent of their legal guardian is never named: when registered in their own name, they are only "
            "counted."
        ),
    },
}


@pytest.mark.parametrize("langue", ["fr", "en"])
def test_seules_les_modifications_de_la_0_5(langue: str) -> None:
    changements = CHANGEMENTS_0_5[langue]
    confidentialite = deepcopy(textes(f"{langue}-0.4")[0])
    personnes = corps(confidentialite, "personnes-presentees")
    # Après les joueurs de l'annuaire, avant les deux points des lieux et celui des actualités
    points = personnes[1]["elements"]
    points[-3:-3] = [[{"texte": changements["point"]}]]
    personnes.append({"type": "paragraphe", "texte": [{"texte": changements["paragraphe"]}]})

    assert textes(f"{langue}-0.5") == [confidentialite]


# Spec 4b, § 11 (décision du porteur, 2026-12-31) : un point sur les résultats des matchs et un paragraphe sur les
# tableaux, ajoutés ; la fin de la phrase sur les mineurs non nommés, réécrite
CHANGEMENTS_0_6: dict[str, dict[str, str]] = {
    "fr": {
        "point": "les résultats de leurs matchs et leur palmarès ;",
        "ancienne": "inscrit en son nom, il est seulement compté.",
        "nouvelle": (
            "inscrit en son nom, il est compté, et apparaît comme « Joueur non affiché » dans les tableaux, les "
            "matchs et les classements, avec ses scores et sa place."
        ),
        "mineurs": "Dans un tableau de tournoi, un joueur mineur apparaît comme « Joueur non affiché ».",
    },
    "en": {
        "point": "the results of their matches and their honours;",
        "ancienne": "when registered in their own name, they are only counted.",
        "nouvelle": (
            "when registered in their own name, they are counted and appear as “Player not shown” in brackets, "
            "matches and standings, with their scores and placing."
        ),
        "mineurs": "In a tournament bracket, a minor player appears as “Player not shown”.",
    },
}


@pytest.mark.parametrize("langue", ["fr", "en"])
def test_seules_les_modifications_de_la_0_6(langue: str) -> None:
    changements = CHANGEMENTS_0_6[langue]
    confidentialite = deepcopy(textes(f"{langue}-0.5")[0])
    personnes = corps(confidentialite, "personnes-presentees")
    points = personnes[1]["elements"]
    # Juste après le point des tournois de la 0.5
    tournois = points.index([{"texte": CHANGEMENTS_0_5[langue]["point"]}])
    points.insert(tournois + 1, [{"texte": changements["point"]}])
    # Le dernier paragraphe, celui des tournois de la 0.5
    paragraphe = personnes[-1]["texte"][0]
    assert paragraphe["texte"].endswith(changements["ancienne"])
    paragraphe["texte"] = paragraphe["texte"].removesuffix(changements["ancienne"]) + changements["nouvelle"]
    # La page des mineurs part de sa dernière version, la 0.2
    mineurs = deepcopy(textes(f"{langue}-0.2")[1])
    corps(mineurs, "ce-que-le-site-publie").append({"type": "paragraphe", "texte": [{"texte": changements["mineurs"]}]})

    assert textes(f"{langue}-0.6") == [confidentialite, mineurs]
