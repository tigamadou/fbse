"""Lecture des paramètres d'un annuaire ; les teams s'en servent aussi. Aucune valeur ne provoque d'erreur."""

import re

RECHERCHE_MAX = 100


def mots(q: str) -> list[str]:
    """Mots cherchés ; la base refuse le caractère nul."""
    return q.replace("\x00", "")[:RECHERCHE_MAX].split()


def page_bornee(page: str, total: int, par_page: int) -> int:
    """La page demandée, ramenée entre la première et la dernière."""
    derniere = max(1, -(-total // par_page))
    chiffres = page.lstrip("0") if re.fullmatch("[0-9]+", page) else ""
    if not chiffres:
        return 1
    # La longueur d'abord : Python refuse de convertir un nombre démesuré
    return derniere if len(chiffres) > len(str(derniere)) else min(int(chiffres), derniere)
