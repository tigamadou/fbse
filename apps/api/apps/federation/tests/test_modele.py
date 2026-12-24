from datetime import date

import pytest
from django.db import IntegrityError

from apps.federation.models import Commission, DateCle, Ligue, Membre
from apps.federation.tests.fabriques import (
    creer_commission,
    creer_date_cle,
    creer_ligue,
    creer_mandat,
    creer_membre,
)

pytestmark = pytest.mark.django_db


def test_les_douze_departements_sont_declares_dans_l_ordre_alphabetique() -> None:
    assert Ligue.Departement.values == [
        "alibori",
        "atacora",
        "atlantique",
        "borgou",
        "collines",
        "couffo",
        "donga",
        "littoral",
        "mono",
        "oueme",
        "plateau",
        "zou",
    ]


def test_les_dates_cles_se_lisent_dans_l_ordre_du_temps() -> None:
    for mois in (date(2026, 9, 1), date(2025, 3, 1), date(2024, 5, 1)):
        creer_date_cle(mois=mois)

    assert [d.mois.year for d in DateCle.objects.all()] == [2024, 2025, 2026]


def test_les_membres_et_les_commissions_suivent_l_ordre_choisi() -> None:
    for ordre in (2, 1):
        creer_membre(ordre=ordre, fonction_fr=f"Membre {ordre}")
        creer_commission(ordre=ordre, nom_fr=f"Commission {ordre}")

    assert [m.fonction_fr for m in Membre.objects.all()] == ["Membre 1", "Membre 2"]
    assert [c.nom_fr for c in Commission.objects.all()] == ["Commission 1", "Commission 2"]


def test_les_ligues_se_lisent_par_departement() -> None:
    for departement in ("zou", "alibori", "oueme"):
        creer_ligue(departement=departement)

    assert [ligue.departement for ligue in Ligue.objects.all()] == ["alibori", "oueme", "zou"]


def test_la_base_refuse_deux_ligues_pour_un_departement() -> None:
    creer_ligue(departement="zou")

    with pytest.raises(IntegrityError):
        creer_ligue(departement="zou")


@pytest.mark.parametrize(
    ("champs", "contrainte"),
    [
        ({"departement": "paris"}, "federation_ligue_departement_connu"),
        ({"etat": "dissoute"}, "federation_ligue_etat_connu"),
        ({"responsable": "Prénom Nom", "role": "chef"}, "federation_ligue_role_connu"),
        ({"responsable": "Prénom Nom"}, "federation_ligue_responsable_et_role"),
        ({"role": "president"}, "federation_ligue_responsable_et_role"),
    ],
)
def test_la_base_refuse_une_ligue_incoherente(champs: dict[str, str], contrainte: str) -> None:
    with pytest.raises(IntegrityError, match=contrainte):
        creer_ligue(**champs)


def test_la_base_refuse_un_second_mandat() -> None:
    creer_mandat()

    with pytest.raises(IntegrityError, match="federation_mandat_unique"):
        creer_mandat(pk=2)


def test_la_base_refuse_un_mandat_qui_finit_avant_de_commencer() -> None:
    with pytest.raises(IntegrityError, match="federation_mandat_ordre"):
        creer_mandat(fin=2025)


def test_chaque_objet_se_nomme() -> None:
    objets = [
        creer_date_cle(titre_fr="Fondation"),
        creer_membre(nom="Prénom Nom"),
        creer_commission(nom_fr="Commission sportive"),
        creer_ligue(departement="zou"),
        creer_mandat(),
    ]

    assert [str(objet) for objet in objets] == ["Fondation", "Prénom Nom", "Commission sportive", "zou", "2025-2029"]
