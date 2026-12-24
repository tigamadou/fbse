from collections.abc import Callable
from datetime import date

import pytest

from apps.actualites.tests.fabriques import creer_image
from apps.federation.models import Commission, DateCle, Ligue, Mandat, Membre
from apps.federation.services import (
    DonneesCommission,
    DonneesDateCle,
    DonneesLigue,
    DonneesMembre,
    FederationRefusee,
    enregistrer_commission,
    enregistrer_date_cle,
    enregistrer_ligue,
    enregistrer_mandat,
    enregistrer_membre,
)
from apps.federation.tests.fabriques import creer_membre

pytestmark = pytest.mark.django_db

MAI = date(2024, 5, 1)


def commission(**champs: object) -> DonneesCommission:
    valeurs: dict[str, object] = {
        "nom_fr": "Commission",
        "role_fr": "Rôle",
        "description_fr": "Description",
        "presidence": "Prénom Nom",
        "membres": 5,
    }
    return DonneesCommission(**(valeurs | champs))  # type: ignore[arg-type]


def test_une_date_cle_est_ramenee_au_premier_du_mois() -> None:
    date_cle = enregistrer_date_cle(DonneesDateCle(mois=date(2024, 5, 17), titre_fr="Fondation", texte_fr="Texte"))

    assert date_cle.mois == MAI
    assert DateCle.objects.get().mois == MAI


def test_les_espaces_de_bord_sont_retires() -> None:
    enregistrer_membre(DonneesMembre(nom="  Prénom Nom ", fonction_fr=" Président\n", presentation_fr=" Texte "))

    membre = Membre.objects.get()
    assert (membre.nom, membre.fonction_fr, membre.presentation_fr) == ("Prénom Nom", "Président", "Texte")


@pytest.mark.parametrize(
    "enregistrer",
    [
        lambda: enregistrer_date_cle(DonneesDateCle(mois=MAI, titre_fr="   ", texte_fr="Texte")),
        lambda: enregistrer_membre(DonneesMembre(nom="Prénom Nom", fonction_fr="   ", presentation_fr="Texte")),
        lambda: enregistrer_commission(commission(nom_fr="   ")),
        lambda: enregistrer_ligue(
            DonneesLigue(departement="zou", etat="active", responsable="   ", role="president")
        ),
        lambda: enregistrer_mandat(2025, 2024),
    ],
    ids=["date-cle", "membre", "commission", "ligue", "mandat"],
)
def test_un_texte_obligatoire_vide_est_refuse(enregistrer: Callable[[], object]) -> None:
    with pytest.raises(FederationRefusee):
        enregistrer()

    for modele in (DateCle, Membre, Commission, Ligue, Mandat):
        assert modele._default_manager.count() == 0


def test_un_texte_trop_long_est_refuse() -> None:
    with pytest.raises(FederationRefusee, match="^titre_fr : "):
        enregistrer_date_cle(DonneesDateCle(mois=MAI, titre_fr="a" * 121, texte_fr="Texte"))


def test_un_refus_ne_change_ni_la_base_ni_l_objet() -> None:
    membre = creer_membre(nom="Prénom Nom")

    with pytest.raises(FederationRefusee):
        enregistrer_membre(DonneesMembre(nom="Autre Nom", fonction_fr="", presentation_fr="Texte"), membre)

    assert membre.nom == "Prénom Nom"
    assert Membre.objects.get().nom == "Prénom Nom"


def test_un_objet_existant_est_modifie_sans_doublon() -> None:
    membre = creer_membre()

    rendu = enregistrer_membre(DonneesMembre(nom="Autre Nom", fonction_fr="F", presentation_fr="P"), membre)

    assert rendu.pk == membre.pk
    assert Membre.objects.get().nom == "Autre Nom"


def test_un_membre_garde_sa_photo() -> None:
    image = creer_image()

    enregistrer_membre(DonneesMembre(nom="Prénom Nom", fonction_fr="F", presentation_fr="P", image=image))

    assert Membre.objects.get().image == image


def test_un_membre_peut_n_avoir_aucune_photo() -> None:
    enregistrer_membre(DonneesMembre(nom="Prénom Nom", fonction_fr="F", presentation_fr="P"))

    assert Membre.objects.get().image is None


def test_un_nombre_de_membres_negatif_est_refuse() -> None:
    with pytest.raises(FederationRefusee, match="^membres : "):
        enregistrer_commission(commission(membres=-1))

    assert not Commission.objects.exists()


def test_la_ligue_d_un_departement_est_remplacee() -> None:
    enregistrer_ligue(DonneesLigue(departement="donga", etat="en-creation"))
    enregistrer_ligue(DonneesLigue(departement="donga", etat="active"))

    assert [(ligue.departement, ligue.etat) for ligue in Ligue.objects.all()] == [("donga", "active")]


@pytest.mark.parametrize(
    "donnees",
    [
        DonneesLigue(departement="paris", etat="active"),
        DonneesLigue(departement="zou", etat="dissoute"),
        DonneesLigue(departement="zou", etat="active", role="president"),
    ],
    ids=["departement-inconnu", "etat-inconnu", "role-sans-responsable"],
)
def test_une_ligue_incoherente_est_refusee(donnees: DonneesLigue) -> None:
    with pytest.raises(FederationRefusee):
        enregistrer_ligue(donnees)

    assert not Ligue.objects.exists()


def test_le_mandat_est_remplace() -> None:
    enregistrer_mandat(2025, 2029)
    enregistrer_mandat(2029, 2033)

    assert [(m.debut, m.fin) for m in Mandat.objects.all()] == [(2029, 2033)]
