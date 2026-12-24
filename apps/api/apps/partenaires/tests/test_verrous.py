"""L'écriture d'un partenaire existant le réserve : deux écritures simultanées passent l'une après l'autre.

Une seconde connexion tient la ligne « FOR KEY SHARE » : un `UPDATE` passerait, seul un `SELECT … FOR UPDATE` doit
attendre. Le verrou n'est jamais rendu : l'attente bornée échoue à coup sûr.
"""

from collections.abc import Iterator

import pytest
from django.db import OperationalError, connection

from apps.partenaires.models import Partenaire
from apps.partenaires.services import DonneesPartenaire, enregistrer_partenaire
from apps.partenaires.tests.fabriques import creer_partenaire

pytestmark = pytest.mark.django_db(transaction=True)


@pytest.fixture
def reserve() -> Iterator[Partenaire]:
    """Un partenaire dont une autre connexion tient la ligne."""
    partenaire = creer_partenaire()
    autre = connection.copy()
    try:
        autre.set_autocommit(False)
        with autre.cursor() as curseur:
            curseur.execute(
                f"SELECT id FROM {Partenaire._meta.db_table} WHERE id = %s FOR KEY SHARE",
                [partenaire.pk],
            )
        with connection.cursor() as curseur:
            curseur.execute("SET lock_timeout = '500ms'")
        yield partenaire
    finally:
        autre.rollback()
        autre.close()
        with connection.cursor() as curseur:
            curseur.execute("RESET lock_timeout")


def test_l_ecriture_attend_le_verrou(reserve: Partenaire) -> None:
    # Le nom ne change pas : sur une colonne unique, l'UPDATE attendrait à lui seul
    with pytest.raises(OperationalError, match="lock timeout"):
        enregistrer_partenaire(DonneesPartenaire(nom=reserve.nom, ordre=7), reserve)

    assert Partenaire.objects.get(pk=reserve.pk).ordre == 0
