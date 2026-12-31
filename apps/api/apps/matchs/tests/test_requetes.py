"""Le nombre de requêtes des services et de la lecture ne suit pas la taille des phases."""

import pytest
from django.db import connection
from django.test.utils import CaptureQueriesContext

from apps.matchs import lecture
from apps.matchs.services import DonneesPhase, mettre_en_direct
from apps.matchs.tests.aides import epreuve_tiree, gagner, match, matchs, par_les_tetes, phase

pytestmark = pytest.mark.django_db

POULES = DonneesPhase(format="poules", manches=1, poules=2, qualifies=1)
FINALE = DonneesPhase(format="simple", manches=1)


def requetes(inscrits: int) -> dict[str, int]:
    """Après des poules toutes jouées, ce que coûtent le départ et le score de la finale, puis la lecture."""
    epreuve, inscriptions = epreuve_tiree(inscrits, POULES, FINALE)
    par_les_tetes(epreuve, inscriptions)
    finale = match(epreuve, 1, 2)
    versions = [m.version for m in matchs(epreuve)]
    comptes = {}
    with CaptureQueriesContext(connection) as direct:
        mettre_en_direct(finale)
    assert [m.version for m in matchs(epreuve)] == [version + 1 for version in versions]
    with CaptureQueriesContext(connection) as saisie:
        gagner(epreuve, 1, ordre=2)
    with CaptureQueriesContext(connection) as lue:
        lecture.tables(phase(epreuve))
        lecture.resolution(phase(epreuve))
    comptes["direct"], comptes["saisie"], comptes["lecture"] = len(direct), len(saisie), len(lue)
    return comptes


def test_les_requetes_ne_suivent_pas_la_taille_de_la_phase_precedente() -> None:
    # 6 matchs de poule, puis 56
    assert requetes(16) == requetes(6)
