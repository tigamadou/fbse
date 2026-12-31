"""Réglages permis et scores permis (spec 4b, § 5)."""

from collections.abc import Sequence

from .types import Reglage

ELIMINATIONS = ("simple", "double")
MANCHES = (1, 3, 5, 7)
ENCHAINEMENTS = {
    suite
    for e in ELIMINATIONS
    for suite in (
        (e,),
        ("poules", e),
        ("championnat", e),
        ("poules", "poules", e),
    )
} | {("championnat",)}


def verifier_enchainement(reglages: Sequence[Reglage], participants: int | None) -> None:
    """Refuse par ValueError. Sans nombre de participants, seuls les réglages sont contrôlés."""
    if tuple(reglage.format for reglage in reglages) not in ENCHAINEMENTS:
        raise ValueError("Cet enchaînement de phases n'est pas permis.")
    for rang, reglage in enumerate(reglages, start=1):
        _verifier_phase(reglage, participants, suivie=rang < len(reglages))
        # La phase suivante reçoit les qualifiés
        participants = reglage.poules * reglage.qualifies if reglage.format == "poules" else reglage.qualifies


def _verifier_phase(reglage: Reglage, participants: int | None, *, suivie: bool) -> None:
    _verifier_options(reglage)
    if reglage.format in ELIMINATIONS:
        if reglage.poules != 1 or reglage.qualifies != 0:
            raise ValueError("Une élimination n'a ni poules ni qualifiés.")
        if participants is not None and not 2 <= participants <= 256:
            raise ValueError("Une élimination réunit de 2 à 256 participants.")
        if reglage.petite_finale and participants is not None and participants < 4:
            raise ValueError("Le match pour la troisième place demande au moins 4 participants.")
    elif reglage.format == "championnat":
        _verifier_championnat(reglage, participants, suivie=suivie)
    else:
        _verifier_poules(reglage, participants)


def _verifier_options(reglage: Reglage) -> None:
    championnat = reglage.format == "championnat"
    if reglage.manches not in MANCHES and not (reglage.manches == 2 and championnat):
        raise ValueError("Les matchs se jouent en 1, 3, 5 ou 7 manches, ou en 2 en championnat.")
    if reglage.manches_finale is not None and (
        reglage.format not in ELIMINATIONS or reglage.manches_finale not in MANCHES
    ):
        raise ValueError("Seule une élimination a une finale en 1, 3, 5 ou 7 manches.")
    if reglage.petite_finale and reglage.format != "simple":
        raise ValueError("Le match pour la troisième place n'existe qu'en élimination simple.")
    if reglage.aller_retour and not championnat:
        raise ValueError("Seul un championnat se joue en aller-retour.")


def _verifier_championnat(reglage: Reglage, participants: int | None, *, suivie: bool) -> None:
    if reglage.poules != 1:
        raise ValueError("Un championnat n'a qu'une poule.")
    if participants is not None and not 2 <= participants <= 20:
        raise ValueError("Un championnat réunit de 2 à 20 participants.")
    maximum = 20 if participants is None else participants
    if suivie and not 2 <= reglage.qualifies <= maximum:
        raise ValueError("Le championnat qualifie au moins 2 participants, et pas plus qu'il n'en réunit.")
    if not suivie and reglage.qualifies != 0:
        raise ValueError("Un championnat sans phase suivante ne qualifie personne.")


def _verifier_poules(reglage: Reglage, participants: int | None) -> None:
    if not 2 <= reglage.poules <= 32:
        raise ValueError("Il faut de 2 à 32 poules.")
    if participants is not None and not 3 * reglage.poules <= participants <= 8 * reglage.poules:
        raise ValueError("Chaque poule réunit de 3 à 8 participants.")
    maximum = 8 if participants is None else participants // reglage.poules
    if not 1 <= reglage.qualifies <= maximum:
        raise ValueError("Chaque poule qualifie au moins 1 participant, et pas plus que sa plus petite taille.")


def verifier_score(a: int, b: int, manches: int, format: str) -> None:
    """Refuse par ValueError un score qu'un match ne peut pas produire."""
    if manches == 2 and format == "championnat":
        permis = a >= 0 and b >= 0 and a + b == 2
    elif manches in MANCHES:
        requis = manches // 2 + 1
        permis = max(a, b) == requis and 0 <= min(a, b) < requis
    else:
        raise ValueError(f"Un match ne se joue pas en {manches} manches dans ce format.")
    if not permis:
        raise ValueError(f"Score impossible en {manches} manches : {a} à {b}.")
