"""Chaque écriture d'un jeu existant réserve sa ligne : deux écritures simultanées passent l'une après l'autre.

Une seconde connexion tient la ligne « FOR KEY SHARE » : un `UPDATE` passerait, seul un `SELECT … FOR UPDATE` doit
attendre. Le verrou n'est jamais rendu : l'attente bornée échoue à coup sûr.
"""

from collections.abc import Callable, Iterator
from contextlib import contextmanager

import pytest
from django.db import OperationalError, connection, models

from apps.jeux.models import Jeu
from apps.jeux.services import DonneesJeu, activer, desactiver, enregistrer_jeu
from apps.liens.models import Lien

pytestmark = pytest.mark.django_db(transaction=True)


@contextmanager
def tenue(objet: models.Model) -> Iterator[None]:
    """Une autre connexion tient la ligne de l'objet."""
    autre = connection.copy()
    try:
        autre.set_autocommit(False)
        with autre.cursor() as curseur:
            curseur.execute(f"SELECT id FROM {objet._meta.db_table} WHERE id = %s FOR KEY SHARE", [objet.pk])
        with connection.cursor() as curseur:
            curseur.execute("SET lock_timeout = '500ms'")
        yield
    finally:
        autre.rollback()
        autre.close()
        with connection.cursor() as curseur:
            curseur.execute("RESET lock_timeout")


def modifier(jeu: Jeu) -> None:
    enregistrer_jeu(DonneesJeu(nom="Autre", code=jeu.code, slug=jeu.slug), jeu)


@pytest.mark.parametrize("ecrire", [modifier, activer, desactiver])
def test_une_ecriture_attend_la_ligne_du_jeu(ecrire: Callable[[Jeu], object]) -> None:
    jeu = enregistrer_jeu(DonneesJeu(nom="Tekken 8", code="TK8", slug="tekken-8"))

    with tenue(jeu), pytest.raises(OperationalError, match="lock timeout"):
        ecrire(jeu)

    assert not Lien.objects.exists()
