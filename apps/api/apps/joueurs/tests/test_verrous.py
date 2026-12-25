"""La modification d'un joueur le réserve : deux écritures simultanées passent l'une après l'autre.

Une seconde connexion tient la ligne « FOR KEY SHARE » : un `UPDATE` passerait, seul un `SELECT … FOR UPDATE` doit
attendre. Le verrou n'est jamais rendu : l'attente bornée échoue à coup sûr. Le pseudo et le slug ne changent pas.
"""

import pytest
from django.db import OperationalError, connection

from apps.joueurs.models import Joueur
from apps.joueurs.services import DonneesJoueur, enregistrer_joueur
from apps.joueurs.tests.fabriques import creer_joueur

pytestmark = pytest.mark.django_db(transaction=True)


def test_la_modification_attend_le_verrou() -> None:
    joueur = creer_joueur()
    autre = connection.copy()
    try:
        autre.set_autocommit(False)
        with autre.cursor() as curseur:
            curseur.execute(f"SELECT id FROM {Joueur._meta.db_table} WHERE id = %s FOR KEY SHARE", [joueur.pk])
        with connection.cursor() as curseur:
            curseur.execute("SET lock_timeout = '500ms'")

        with pytest.raises(OperationalError, match="lock timeout"):
            enregistrer_joueur(DonneesJoueur(pseudo=joueur.pseudo, mineur=True, masque=False), joueur)
    finally:
        autre.rollback()
        autre.close()
        with connection.cursor() as curseur:
            curseur.execute("RESET lock_timeout")
