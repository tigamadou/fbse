from typing import Any

import pytest

from apps.associations.models import Association
from apps.associations.services import AssociationRefusee, DonneesAssociation, enregistrer_association
from apps.associations.tests.fabriques import creer_association
from apps.joueurs.tests.concurrence import avant_insertion
from apps.liens.models import Lien
from apps.selections.tests.fabriques import creer_image

pytestmark = pytest.mark.django_db


def donnees(**champs: Any) -> DonneesAssociation:
    valeurs: dict[str, Any] = {
        "nom": "Cotonou Esports Club",
        "sigle": "CEC",
        "ville": "Cotonou",
        "departement": "littoral",
    }
    return DonneesAssociation(**(valeurs | champs))


def test_enregistrement_complet() -> None:
    logo = creer_image()

    cree = enregistrer_association(
        donnees(
            nom=" Cotonou Esports Club ",
            sigle=" CEC ",
            ville="  Abomey   Calavi ",
            departement="atlantique",
            publiee=False,
            presentation_fr=" Un club. ",
            presentation_en=" A club. ",
            telephone=" +229 01 00 00 00 01 ",
            courriel=" contact@cec.example ",
            site=" https://cec.example ",
            image=logo,
        )
    )

    relue = Association.objects.get(pk=cree.pk)
    assert (relue.nom, relue.sigle, relue.slug) == ("Cotonou Esports Club", "CEC", "cotonou-esports-club")
    assert (relue.ville, relue.departement, relue.publiee) == ("Abomey Calavi", "atlantique", False)
    assert (relue.presentation_fr, relue.presentation_en) == ("Un club.", "A club.")
    assert (relue.telephone, relue.courriel) == ("+229 01 00 00 00 01", "contact@cec.example")
    assert (relue.site, relue.image) == ("https://cec.example", logo)
    assert not Lien.objects.exists()


@pytest.mark.parametrize(
    ("champs", "champ"),
    [
        ({"nom": " "}, "nom"),
        ({"nom": "a" * 121}, "nom"),
        ({"nom": "<b>Club</b>"}, "nom"),
        ({"sigle": ""}, "sigle"),
        ({"sigle": "A" * 9}, "sigle"),
        ({"ville": ""}, "ville"),
        ({"ville": "a" * 61}, "ville"),
        ({"ville": "Coto\nnou"}, "ville"),
        ({"departement": ""}, "departement"),
        ({"departement": "paris"}, "departement"),
        ({"presentation_fr": "a" * 601}, "presentation_fr"),
        ({"presentation_fr": "<p>a</p>"}, "presentation_fr"),
        ({"presentation_en": "a" * 601}, "presentation_en"),
        ({"presentation_en": "<p>a</p>"}, "presentation_en"),
        ({"telephone": "abc"}, "telephone"),
        ({"telephone": "1" * 31}, "telephone"),
        ({"courriel": "a@"}, "courriel"),
        ({"site": "ftp://x.example"}, "site"),
        ({"site": "HTTP://x.example"}, "site"),
        ({"site": "javascript:alert(1)"}, "site"),
        ({"site": "https://"}, "site"),
    ],
)
def test_refuse(champs: dict[str, str], champ: str) -> None:
    with pytest.raises(AssociationRefusee, match=f"^{champ} : "):
        enregistrer_association(donnees(**champs))

    assert not Association.objects.exists()


def test_les_champs_facultatifs_restent_vides() -> None:
    association = enregistrer_association(donnees())

    association.refresh_from_db()
    assert association.publiee
    assert (association.presentation_fr, association.presentation_en, association.telephone) == ("", "", "")
    assert (association.courriel, association.site, association.image) == ("", "", None)


def test_l_adresse_souhaitee_sert_a_la_creation() -> None:
    assert enregistrer_association(donnees(slug="a-b")).slug == "a-b"


def test_les_adresses_sont_numerotees() -> None:
    adresses = [enregistrer_association(donnees()).slug for _ in range(3)]

    assert adresses == ["cotonou-esports-club", "cotonou-esports-club-2", "cotonou-esports-club-3"]
    assert enregistrer_association(donnees(nom="★★")).slug == "association"


@pytest.mark.parametrize(
    ("nom", "racine"),
    [
        ("a" * 120, "a" * 110),
        # La coupe à 110 caractères tombe sur le tiret
        ("a" * 109 + " " + "b" * 10, "a" * 109),
    ],
)
def test_les_homonymes_a_nom_long_tiennent_dans_le_champ(nom: str, racine: str) -> None:
    adresses = [enregistrer_association(donnees(nom=nom)).slug for _ in range(2)]

    assert adresses == [racine, f"{racine}-2"]
    assert all(len(adresse) <= 120 for adresse in adresses)


def test_renommer_garde_l_adresse() -> None:
    association = enregistrer_association(donnees())

    enregistrer_association(donnees(nom="Autre Club", slug="autre"), association)

    assert list(Association.objects.values_list("nom", "slug")) == [("Autre Club", "cotonou-esports-club")]


def test_depublier_puis_republier() -> None:
    association = enregistrer_association(donnees())

    enregistrer_association(donnees(publiee=False), association)
    assert not Association.objects.get().publiee

    enregistrer_association(donnees(), association)
    assert Association.objects.get().publiee


def test_une_association_supprimee_n_est_pas_recreee() -> None:
    association = creer_association()
    Association.objects.all().delete()

    with pytest.raises(AssociationRefusee, match=r"^association : n'existe plus"):
        enregistrer_association(donnees(), association)

    assert not Association.objects.exists()


@pytest.mark.django_db(transaction=True)
def test_l_adresse_prise_au_meme_instant_est_un_refus() -> None:
    def concurrent() -> None:
        creer_association(slug="cotonou-esports-club", sigle="AUT")

    with (
        avant_insertion("associations_association", concurrent),
        pytest.raises(AssociationRefusee, match=r"^nom : adresse prise"),
    ):
        enregistrer_association(donnees())

    assert [association.sigle for association in Association.objects.all()] == ["AUT"]
