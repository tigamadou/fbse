"""Garde-fou des tests : refuse toute base qui n'est pas la base de test du lot courant.

Appelé par conftest.py avant la création de la base de test, donc avant toute écriture.
"""


class BaseInterdite(RuntimeError):
    """La base visée n'est pas la base de test de ce lot."""


def verifier_base_de_test(nom_base: str, lot: str) -> None:
    attendue = f"test_fbse_{lot.replace('-', '_')}" if lot else "test_fbse"
    if nom_base != attendue:
        raise BaseInterdite(
            f"Tests refusés : base « {nom_base} », attendue « {attendue} » (lot « {lot or 'principal'} »)"
        )
