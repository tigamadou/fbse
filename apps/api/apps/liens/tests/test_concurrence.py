import threading
from concurrent.futures import ThreadPoolExecutor

import pytest
from django.db import connection

from apps.liens.models import Lien
from apps.liens.services import CodeDejaPris, creer_lien


@pytest.mark.django_db(transaction=True)
def test_des_demandes_simultanees_ne_reattribuent_pas_un_code() -> None:
    depart = threading.Barrier(8, timeout=10)

    def demander(cible: str) -> str | None:
        """La cible si le code lui est attribué, `None` s'il est déjà pris."""
        try:
            depart.wait()
            return creer_lien("d", cible, "otk3").cible
        except CodeDejaPris:
            return None
        finally:
            connection.close()

    with ThreadPoolExecutor(max_workers=8) as fils:
        resultats = list(fils.map(demander, [f"contenu-{n}" for n in range(8)]))

    gagnants = [cible for cible in resultats if cible is not None]
    assert len(gagnants) == 1
    assert resultats.count(None) == 7
    assert [lien.cible for lien in Lien.objects.all()] == gagnants
