"""Date de l'accord du responsable : sans elle, son contact n'est publié nulle part (spec 3c, § 5)."""

from datetime import date, timedelta
from typing import Any

import pytest
from django.utils import timezone

from apps.lieux.models import Lieu
from apps.lieux.services import DonneesLieu, LieuRefuse, enregistrer_lieu
from apps.lieux.tests.test_services import donnees

pytestmark = pytest.mark.django_db

ANCIEN = date(2026, 12, 1)
NOUVEAU = date(2026, 12, 15)
CONTACT: dict[str, str] = {
    "responsable_nom": "Responsable (démo)",
    "responsable_telephone": "+229 01 00 00 00 01",
    "responsable_courriel": "contact@salle.example",
}
AUTRES: dict[str, str] = {
    "responsable_nom": "Autre responsable (démo)",
    "responsable_telephone": "+229 01 00 00 00 02",
    "responsable_courriel": "autre@salle.example",
}
CHANGEMENTS = [
    pytest.param(champ, avant, apres, id=f"{champ}-{cas}")
    for champ in CONTACT
    for cas, avant, apres in (
        ("ajout", "", CONTACT[champ]),
        ("modification", CONTACT[champ], AUTRES[champ]),
        ("retrait", CONTACT[champ], ""),
    )
]


def saisie(**champs: Any) -> DonneesLieu:
    return donnees(**(CONTACT | {"accord_le": ANCIEN} | champs))


def relu(lieu: Lieu) -> date | None:
    lieu.refresh_from_db()
    return lieu.accord_le


def test_sans_contact_ni_date() -> None:
    assert relu(enregistrer_lieu(donnees())) is None


def test_une_date_sans_contact_est_refusee_a_la_creation() -> None:
    with pytest.raises(LieuRefuse, match=r"^accord_le : aucun contact"):
        enregistrer_lieu(donnees(accord_le=ANCIEN))

    assert not Lieu.objects.exists()


def test_une_date_future_est_refusee() -> None:
    demain = timezone.localdate() + timedelta(days=1)

    with pytest.raises(LieuRefuse, match=r"^accord_le : dans le futur"):
        enregistrer_lieu(saisie(accord_le=demain))

    assert not Lieu.objects.exists()


def test_la_date_du_jour_est_acceptee() -> None:
    aujourd_hui = timezone.localdate()

    assert relu(enregistrer_lieu(saisie(accord_le=aujourd_hui))) == aujourd_hui


@pytest.mark.parametrize("champ", CONTACT)
def test_la_creation_garde_la_date_donnee(champ: str) -> None:
    assert relu(enregistrer_lieu(donnees(accord_le=ANCIEN, **{champ: CONTACT[champ]}))) == ANCIEN


@pytest.mark.parametrize("date_donnee", [ANCIEN, NOUVEAU, None])
def test_contacts_inchanges_la_date_donnee_est_enregistree(date_donnee: date | None) -> None:
    lieu = enregistrer_lieu(saisie())

    enregistrer_lieu(saisie(accord_le=date_donnee), lieu)

    assert relu(lieu) == date_donnee


def test_changer_l_horaire_ou_le_nom_du_lieu_garde_la_date() -> None:
    lieu = enregistrer_lieu(saisie())

    enregistrer_lieu(saisie(nom="Autre salle", horaires_fr="9 h – 23 h"), lieu)

    assert relu(lieu) == ANCIEN


def test_un_espace_de_bord_n_est_pas_un_changement() -> None:
    lieu = enregistrer_lieu(saisie())

    enregistrer_lieu(saisie(responsable_telephone=f"  {CONTACT['responsable_telephone']} "), lieu)

    assert relu(lieu) == ANCIEN


@pytest.mark.parametrize(("champ", "avant", "apres"), CHANGEMENTS)
@pytest.mark.parametrize(("date_donnee", "attendue"), [(ANCIEN, None), (NOUVEAU, NOUVEAU), (None, None)])
def test_un_contact_change_efface_l_ancienne_date(
    champ: str, avant: str, apres: str, date_donnee: date | None, attendue: date | None
) -> None:
    lieu = enregistrer_lieu(saisie(**{champ: avant}))

    enregistrer_lieu(saisie(accord_le=date_donnee, **{champ: apres}), lieu)

    assert relu(lieu) == attendue


def test_les_trois_champs_vides_effacent_la_date_reportee() -> None:
    lieu = enregistrer_lieu(saisie())

    enregistrer_lieu(donnees(accord_le=ANCIEN), lieu)

    assert relu(lieu) is None


def test_les_trois_champs_vides_avec_une_date_nouvelle_sont_refuses() -> None:
    lieu = enregistrer_lieu(saisie())

    with pytest.raises(LieuRefuse, match=r"^accord_le : aucun contact"):
        enregistrer_lieu(donnees(accord_le=NOUVEAU), lieu)

    assert relu(lieu) == ANCIEN
    assert lieu.responsable_nom == CONTACT["responsable_nom"]
