"""Lecteur des textes de contenus/ : un Markdown réduit, lu strictement.

Avant le premier « ## », tout est ignoré. Ensuite, des paquets séparés par des lignes vides : « ## Titre », puis
« Introduction : … », puis des articles « ### Titre (`cle`) » faits de paragraphes et de listes « - » ; « **gras** » et
« [texte](adresse) » sont les seules marques. Tout le reste est refusé : un mot ne se perd pas en silence.
"""

import re
from dataclasses import dataclass, field

PAQUETS = re.compile(r"\n\s*\n")
TITRE = re.compile(r"## (.+)")
ARTICLE = re.compile(r"### (.+) \(`([^`]*)`\)")
INTRODUCTION = re.compile(r"Introduction ?: ")
# Titre, citation, tableau, autre puce ou liste numérotée
AUTRE_SYNTAXE = re.compile(r"(#|>|\||\+ |\d+[.)](\s|$))")
MARQUE = re.compile(r"\*\*(?P<gras>.+?)\*\*|\[(?P<texte>[^\[\]]*)\]\((?P<lien>[^()\s]*)\)")
RESTES = ("*", "`", "](")


class RedactionInvalide(ValueError):
    """Texte que le lecteur ne sait pas rendre fidèlement."""


@dataclass(frozen=True)
class Texte:
    titre: str
    introduction: str
    # Forme attendue par DonneesVersion
    articles: list[dict[str, object]] = field(default_factory=list)


def _nu(texte: str) -> str:
    """Le texte, s'il ne reste aucune marque dedans."""
    if any(marque in texte for marque in RESTES):
        raise RedactionInvalide(f"Syntaxe non prise en charge : « {texte} »")
    return texte


def _segments(texte: str) -> list[dict[str, object]]:
    if "![" in texte:
        raise RedactionInvalide(f"Image non prise en charge : « {texte} »")
    segments: list[dict[str, object]] = []
    fin = 0
    for marque in MARQUE.finditer(texte):
        segments.append({"texte": _nu(texte[fin : marque.start()])})
        if marque["gras"] is not None:
            segments.append({"texte": _nu(marque["gras"]), "gras": True})
        else:
            segments.append({"texte": _nu(marque["texte"]), "lien": marque["lien"]})
        fin = marque.end()
    segments.append({"texte": _nu(texte[fin:])})
    return [segment for segment in segments if segment["texte"]]


def _verifier_lignes(lignes: list[str]) -> None:
    """Refuse une ligne qui ouvrirait autre chose : recollée à la précédente, sa marque passerait pour du texte."""
    for ligne in lignes:
        if ligne.lstrip().startswith("- ") or AUTRE_SYNTAXE.match(ligne.lstrip()):
            raise RedactionInvalide(f"Syntaxe non prise en charge : « {ligne} »")


def _liste(lignes: list[str]) -> dict[str, object]:
    elements: list[str] = []
    for ligne in lignes:
        if ligne.startswith("- "):
            elements.append(ligne[2:].strip())
        elif ligne.startswith("  "):
            _verifier_lignes([ligne])
            elements[-1] += f" {ligne.strip()}"
        else:
            raise RedactionInvalide(f"Ligne hors de la liste : « {ligne} »")
    return {"type": "liste", "numerotee": False, "elements": [_segments(element) for element in elements]}


def _bloc(lignes: list[str]) -> dict[str, object]:
    if lignes[0].startswith("- "):
        return _liste(lignes)
    _verifier_lignes(lignes)
    return {"type": "paragraphe", "texte": _segments(" ".join(ligne.strip() for ligne in lignes))}


def _introduction(lignes: list[str]) -> str:
    _verifier_lignes(lignes)
    texte = " ".join(ligne.strip() for ligne in lignes)
    entete = INTRODUCTION.match(texte)
    if entete is None:
        raise RedactionInvalide("Chaque document commence par « Introduction : »")
    introduction = texte[entete.end() :]
    if MARQUE.search(introduction):
        raise RedactionInvalide("L'introduction est un texte simple")
    return _nu(introduction)


def _document(paquets: list[list[str]]) -> Texte:
    """Un document : son titre, puis tout ce qui le suit jusqu'au titre suivant."""
    entete, suite = paquets[0], paquets[1:]
    titre = TITRE.fullmatch(entete[0])
    if titre is None or len(entete) > 1 or not suite:
        raise RedactionInvalide(f"Titre seul, suivi de son introduction : « {entete[0]} »")
    texte = Texte(_nu(titre[1]), _introduction(suite[0]))
    corps: list[object] | None = None
    for lignes in suite[1:]:
        if lignes[0].startswith("### "):
            article = ARTICLE.fullmatch(lignes[0])
            if article is None or len(lignes) > 1:
                raise RedactionInvalide(f"Article seul, avec sa clé : « {lignes[0]} »")
            corps = []
            texte.articles.append({"cle": article[2], "titre": _nu(article[1]), "corps": corps})
        elif corps is None:
            raise RedactionInvalide(f"Bloc hors article : « {lignes[0]} »")
        else:
            corps.append(_bloc(lignes))
    if any(not article["corps"] for article in texte.articles):
        raise RedactionInvalide(f"{texte.titre} : un article n'a aucun bloc")
    return texte


def lire(source: str) -> list[Texte]:
    """Un Texte par titre « ## », dans l'ordre."""
    documents: list[list[list[str]]] = []
    for paquet in PAQUETS.split(source):
        lignes = paquet.strip("\n").splitlines()
        if lignes and lignes[0].startswith("## "):
            documents.append([lignes])
        elif lignes and documents:
            documents[-1].append(lignes)
    return [_document(paquets) for paquets in documents]
