import hashlib
import re
from pathlib import Path
from typing import Any

import pytest

from apps.legal.redaction import RedactionInvalide, Texte, lire

CONTENUS = Path(__file__).parent.parent / "contenus"
FRANCAIS = (CONTENUS / "fr.md").read_text(encoding="utf-8")

SOURCE = """# Préambule

Ignoré, **même** avec une syntaxe `refusée`.

## Titre du document

Introduction : Une introduction
sur deux lignes.

### Premier article (`premier-article`)

Un paragraphe **en gras** sur
deux lignes, [à compléter : x], puis le [formulaire de
contact](/contact).

- Un élément
  continué ;
- [à compléter : y].

### Second article (`second`)

**Tout en gras.**
"""


def test_lit_un_document() -> None:
    assert lire(SOURCE) == [
        Texte(
            titre="Titre du document",
            introduction="Une introduction sur deux lignes.",
            articles=[
                {
                    "cle": "premier-article",
                    "titre": "Premier article",
                    "corps": [
                        {
                            "type": "paragraphe",
                            "texte": [
                                {"texte": "Un paragraphe "},
                                {"texte": "en gras", "gras": True},
                                {"texte": " sur deux lignes, [à compléter : x], puis le "},
                                {"texte": "formulaire de contact", "lien": "/contact"},
                                {"texte": "."},
                            ],
                        },
                        {
                            "type": "liste",
                            "numerotee": False,
                            "elements": [[{"texte": "Un élément continué ;"}], [{"texte": "[à compléter : y]."}]],
                        },
                    ],
                },
                {
                    "cle": "second",
                    "titre": "Second article",
                    "corps": [{"type": "paragraphe", "texte": [{"texte": "Tout en gras.", "gras": True}]}],
                },
            ],
        )
    ]


DOCUMENT = "## Titre\n\nIntroduction: Intro.\n\n"
ARTICLE = DOCUMENT + "### Article (`a`)\n\n"


@pytest.mark.parametrize(
    "source",
    [
        "## Titre\n",
        "## Titre\n\nPas une introduction.\n",
        "## Titre\nsuite\n\nIntroduction : Intro.\n",
        "## Titre\n\nIntroduction : **Gras**.\n",
        "## Titre *x*\n\nIntroduction : Intro.\n",
        DOCUMENT + "Bloc hors article.\n",
        DOCUMENT + "- Liste hors article\n",
        DOCUMENT + "### Article sans clé\n\nTexte.\n",
        DOCUMENT + "### Article (`a`)\nTexte.\n",
        DOCUMENT + "### Article (`a`)\n",
        DOCUMENT + "### Article (`a`)\n\n### Autre (`b`)\n\nTexte.\n",
        ARTICLE + "#### Sous-titre\n",
        ARTICLE + "# Titre\n",
        ARTICLE + "1. Un\n2. Deux\n",
        ARTICLE + "> Citation\n",
        ARTICLE + "| a | b |\n",
        ARTICLE + "* Un\n",
        ARTICLE + "+ Un\n",
        ARTICLE + "Un *italique*.\n",
        ARTICLE + "Un `code`.\n",
        ARTICLE + "Un [lien](/a b).\n",
        ARTICLE + "Une ![image](/image).\n",
        ARTICLE + "**Voir le [contact](/contact).**\n",
        ARTICLE + "[**Gras**](/contact)\n",
        ARTICLE + "Un paragraphe\n- puis une liste\n",
        ARTICLE + "- Un élément\nsans retrait\n",
        ARTICLE + "- Un élément\n  - une sous-liste\n",
        ARTICLE + "- Un élément\n  ## un titre\n",
        "## Titre\n\nIntroduction : Intro :\n- une puce\n",
        "## Titre\n\nIntroduction : Intro.\n## Autre\n",
        "## Titre\n\nIntroduction : Intro.\n### Article (a)\n",
    ],
)
def test_refus(source: str) -> None:
    with pytest.raises(RedactionInvalide):
        lire(source)


def test_copie_du_fichier_des_textes() -> None:
    contenu = (CONTENUS / "fr.md").read_bytes()

    # Empreinte git de docs/superpowers/specs/2026-12-24-2c-textes-legaux.md, hors du conteneur. S'il change : le
    # recopier, changer cette empreinte et le numéro de version dans demo.py
    empreinte = hashlib.sha1(b"blob %d\0" % len(contenu) + contenu, usedforsecurity=False).hexdigest()

    assert empreinte == "fada51494ed5f9af22f8496d1984e719af45685d"


def mots(texte: str) -> str:
    return " ".join(texte.split())


def depouille(source: str) -> str:
    """Le texte d'un document, sa syntaxe retirée par le test lui-même."""
    lignes = [ligne for ligne in source.splitlines() if not ligne.startswith("## ")]
    texte = "\n".join(re.sub(r"^(### |- |Introduction : )|\(`[a-z-]+`\)$", "", ligne) for ligne in lignes)
    return mots(re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", texte.replace("**", "")))


def recolle(texte: Texte) -> str:
    morceaux = [texte.introduction]
    for article in texte.articles:
        morceaux.append(str(article["titre"]))
        corps: Any = article["corps"]
        for bloc in corps:
            riches = [bloc["texte"]] if bloc["type"] == "paragraphe" else bloc["elements"]
            morceaux += ["".join(segment["texte"] for segment in riche) for riche in riches]
    return mots(" ".join(morceaux))


@pytest.mark.parametrize("nom", ["fr", "fr-0.2", "fr-0.3", "fr-0.4", "fr-0.5", "fr-0.6"])
def test_aucun_mot_perdu(nom: str) -> None:
    source = (CONTENUS / f"{nom}.md").read_text(encoding="utf-8")
    sources = re.split(r"^(?=## )", source, flags=re.MULTILINE)[1:]

    assert [recolle(texte) for texte in lire(source)] == [depouille(document) for document in sources]


def test_structure_francaise() -> None:
    structure = [(texte.titre, [article["cle"] for article in texte.articles]) for texte in lire(FRANCAIS)]

    assert structure == [
        (
            "Mentions légales",
            [
                "editeur",
                "directeur-de-la-publication",
                "hebergement",
                "propriete-intellectuelle",
                "signaler-une-erreur",
            ],
        ),
        (
            "Conditions générales d'utilisation",
            ["objet", "acces", "formulaire-de-contact", "contenus-et-liens", "evolution", "droit-applicable"],
        ),
        (
            "Politique de confidentialité",
            [
                "responsable",
                "formulaire-de-contact",
                "personnes-presentees",
                "destinataires",
                "duree-de-conservation",
                "cookies",
                "protection-contre-les-abus",
                "vos-droits",
            ],
        ),
        (
            "Protection des mineurs",
            ["ce-que-le-site-publie", "en-cas-de-doute", "demander-un-retrait", "signaler", "mineurs-et-contact"],
        ),
    ]
