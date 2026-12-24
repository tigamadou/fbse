"""Enregistrer un objet dont la ligne a été supprimée est refusé : `save()` la recréerait."""

from collections.abc import Callable
from datetime import date

import pytest
from django.db import models

from apps.federation.models import Commission, DateCle, Membre
from apps.federation.services import (
    DonneesCommission,
    DonneesDateCle,
    DonneesMembre,
    FederationRefusee,
    enregistrer_commission,
    enregistrer_date_cle,
    enregistrer_membre,
)
from apps.federation.tests.fabriques import creer_commission, creer_date_cle, creer_membre

pytestmark = pytest.mark.django_db


def modifier_date_cle(date_cle: DateCle) -> None:
    enregistrer_date_cle(DonneesDateCle(mois=date(2024, 5, 1), titre_fr="Titre", texte_fr="Texte"), date_cle)


def modifier_membre(membre: Membre) -> None:
    enregistrer_membre(DonneesMembre(nom="Prénom Nom", fonction_fr="Fonction", presentation_fr="Texte"), membre)


def modifier_commission(commission: Commission) -> None:
    donnees = DonneesCommission(
        nom_fr="Nom", role_fr="Rôle", description_fr="Texte", presidence="Prénom Nom", membres=3
    )
    enregistrer_commission(donnees, commission)


def supprimer_ailleurs(objet: models.Model) -> None:
    """L'objet garde sa clé : il est périmé."""
    type(objet)._default_manager.filter(pk=objet.pk).delete()


def supprimer_l_objet(objet: models.Model) -> None:
    """Django vide alors la clé de l'objet."""
    objet.delete()


@pytest.mark.parametrize("supprimer", [supprimer_ailleurs, supprimer_l_objet])
@pytest.mark.parametrize(
    ("creer", "modifier"),
    [
        (creer_date_cle, modifier_date_cle),
        (creer_membre, modifier_membre),
        (creer_commission, modifier_commission),
    ],
    ids=["date-cle", "membre", "commission"],
)
def test_un_objet_supprime_n_est_pas_recree[M: models.Model](
    creer: Callable[[], M], modifier: Callable[[M], None], supprimer: Callable[[models.Model], None]
) -> None:
    objet = creer()
    supprimer(objet)

    with pytest.raises(FederationRefusee, match="n'existe plus"):
        modifier(objet)

    assert not type(objet)._default_manager.exists()
