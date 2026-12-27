from typing import Any

import pytest
from django.test import Client

from apps.joueurs.tests.concurrence import avant_insertion
from apps.liens.models import Lien
from apps.liens.services import ALPHABET, creer_lien
from apps.lieux.models import Lieu
from apps.lieux.services import DonneesLieu, LieuRefuse, enregistrer_lieu
from apps.lieux.tests.fabriques import creer_lieu

pytestmark = pytest.mark.django_db


def donnees(**champs: Any) -> DonneesLieu:
    valeurs: dict[str, Any] = {
        "nom": "Salle Pahou",
        "adresse": "Rue de la salle",
        "ville": "Ouidah",
        "departement": "atlantique",
    }
    return DonneesLieu(**(valeurs | champs))


def code_du_lien(lieu: Lieu) -> str:
    return Lien.objects.get(prefixe="l", cible=str(lieu.pk)).code


COMPLET: dict[str, Any] = {
    "nom": "Cyber Akpakpa",
    "adresse": "Rue 1.024, quartier Sègbèya",
    "ville": "Cotonou",
    "departement": "littoral",
    "publie": False,
    "latitude": 6.3604,
    "longitude": 2.4632,
    "homologue": True,
    "capacite": 80,
    "postes": 24,
    "equipements": ["pc", "consoles"],
    "detail_postes_fr": "16 PS5, 8 PC",
    "detail_postes_en": "16 PS5, 8 PCs",
    "precision_equipements_fr": "Écrans 27″",
    "precision_equipements_en": "27″ screens",
    "connexion_fr": "Fibre",
    "connexion_en": "Fibre line",
    "accessibilite_fr": "Accès fauteuil",
    "accessibilite_en": "Wheelchair access",
    "horaires_fr": "9 h – 23 h",
    "horaires_en": "9 am – 11 pm",
    "responsable_nom": "Responsable (démo)",
    "responsable_telephone": "+229 01 00 00 00 01",
    "responsable_courriel": "contact@salle.example",
    "accueille_tournois": False,
}


def test_enregistrement_complet() -> None:
    saisie = {
        cle: f"  {valeur} " if isinstance(valeur, str) and cle != "departement" else valeur
        for cle, valeur in COMPLET.items()
    }

    lieu = enregistrer_lieu(donnees(**saisie))
    lieu.refresh_from_db()

    assert {cle: getattr(lieu, cle) for cle in COMPLET} == COMPLET
    assert lieu.slug == "cyber-akpakpa"


def test_la_ville_perd_ses_espaces_en_trop() -> None:
    assert enregistrer_lieu(donnees(ville="  Abomey   Calavi ")).ville == "Abomey Calavi"


def test_les_equipements_suivent_l_ordre_d_affichage() -> None:
    lieu = enregistrer_lieu(donnees(equipements=("secours-electrique", "scene", "pc")))

    assert lieu.equipements == ["pc", "scene", "secours-electrique"]


def test_les_bornes_sont_acceptees() -> None:
    lieu = enregistrer_lieu(donnees(nom="a" * 80, capacite=1, postes=100_000, latitude=12.5, longitude=0.7))

    assert (lieu.capacite, lieu.postes, lieu.latitude, lieu.longitude) == (1, 100_000, 12.5, 0.7)
    assert len(lieu.slug) <= 90


def test_adresse_figee() -> None:
    premier, second = enregistrer_lieu(donnees()), enregistrer_lieu(donnees())
    troisieme = enregistrer_lieu(donnees())
    assert [premier.slug, second.slug, troisieme.slug] == ["salle-pahou", "salle-pahou-2", "salle-pahou-3"]
    code = code_du_lien(premier)

    renomme = enregistrer_lieu(donnees(nom="Autre salle"), premier)

    assert (renomme.slug, code_du_lien(renomme)) == ("salle-pahou", code)


def test_un_nom_sans_lettre_latine_donne_l_adresse_lieu() -> None:
    assert enregistrer_lieu(donnees(nom="東京")).slug == "lieu"


@pytest.mark.parametrize(
    ("nom", "racine"),
    [
        # « Ⅷ » devient « viii » : 30 caractères en donnent 120
        ("Ⅷ" * 30, "viii" * 22 + "vi"),
        # La coupe à 90 caractères tombe sur le tiret
        ("Ⅷ" * 22 + "a " + "b" * 10, "viii" * 22 + "a"),
    ],
)
def test_les_homonymes_a_nom_qui_s_allonge_tiennent_dans_le_champ(nom: str, racine: str) -> None:
    adresses = [enregistrer_lieu(donnees(nom=nom)).slug for _ in range(2)]

    assert adresses == [racine, f"{racine}-2"]
    assert all(len(adresse) <= 100 for adresse in adresses)


@pytest.mark.parametrize(("souhaite", "obtenu"), [("akp", "akp"), ("AKP", "akp")])
def test_le_code_souhaite_est_celui_du_lien(souhaite: str, obtenu: str) -> None:
    assert code_du_lien(enregistrer_lieu(donnees(code=souhaite))) == obtenu


@pytest.mark.parametrize("souhaite", [None, "", "a", "é!", "pris"])
def test_un_code_absent_invalide_ou_pris_est_tire_au_sort(souhaite: str | None) -> None:
    creer_lien("l", "0", "pris")

    code = code_du_lien(enregistrer_lieu(donnees(code=souhaite)))

    assert len(code) == 4
    assert set(code) <= set(ALPHABET)


def test_le_lien_nait_une_seule_fois() -> None:
    lieu = enregistrer_lieu(donnees(code="akp"))

    enregistrer_lieu(donnees(code="autre"), lieu)

    assert Lien.objects.count() == 1
    assert code_du_lien(lieu) == "akp"


def test_un_lieu_non_publie_a_son_lien(client: Client) -> None:
    lieu = enregistrer_lieu(donnees(publie=False, code="cache"))

    assert code_du_lien(lieu) == "cache"
    assert client.get("/api/v1/liens/l/cache").status_code == 404


@pytest.mark.parametrize(
    ("champ", "saisie"),
    [
        ("nom", {"nom": "  "}),
        ("nom", {"nom": "a" * 81}),
        ("nom", {"nom": "<b>Salle</b>"}),
        ("nom", {"nom": "Sal\x00le"}),
        ("adresse", {"adresse": ""}),
        ("adresse", {"adresse": "a" * 161}),
        ("adresse", {"adresse": "<b>Rue</b>"}),
        ("ville", {"ville": "   "}),
        ("ville", {"ville": "a" * 61}),
        ("ville", {"ville": "<b>Ouidah</b>"}),
        ("ville", {"ville": "Oui\x00dah"}),
        ("detail_postes_fr", {"detail_postes_fr": "<b>8 PC</b>"}),
        ("detail_postes_en", {"detail_postes_en": "a" * 161}),
        ("horaires_en", {"horaires_en": "<b>9 am</b>"}),
        ("connexion_fr", {"connexion_fr": "Fi\x00bre"}),
        ("departement", {"departement": "paris"}),
        ("equipements", {"equipements": ["piscine"]}),
        ("equipements", {"equipements": ["pc", "pc"]}),
        ("latitude", {"latitude": 6.36}),
        ("latitude", {"longitude": 2.46}),
        ("latitude", {"latitude": 48.85, "longitude": 2.35}),
        ("latitude", {"latitude": float("nan"), "longitude": 2.35}),
        ("longitude", {"latitude": 6.36, "longitude": 4.0}),
        ("capacite", {"capacite": 0}),
        ("postes", {"postes": 100_001}),
        ("responsable_nom", {"responsable_nom": "<b>Moi</b>"}),
        ("responsable_nom", {"responsable_nom": "a" * 81}),
        ("responsable_telephone", {"responsable_telephone": "97 00 abc"}),
        ("responsable_telephone", {"responsable_telephone": "9" * 31}),
        ("responsable_courriel", {"responsable_courriel": "pas-une-adresse"}),
        ("responsable_courriel", {"responsable_courriel": f"{'a' * 250}@x.example"}),
    ],
)
def test_refus(champ: str, saisie: dict[str, Any]) -> None:
    with pytest.raises(LieuRefuse, match=f"^{champ} : "):
        enregistrer_lieu(donnees(**saisie))

    assert not Lieu.objects.exists()
    assert not Lien.objects.exists()


@pytest.mark.parametrize("champ", ["responsable_telephone", "responsable_courriel"])
def test_le_refus_ne_recopie_pas_le_contact(champ: str) -> None:
    with pytest.raises(LieuRefuse) as refus:
        enregistrer_lieu(donnees(**{champ: "secret-saisi"}))

    assert "secret-saisi" not in str(refus.value)


def test_reecriture() -> None:
    lieu = enregistrer_lieu(donnees(capacite=80, connexion_fr="Fibre", equipements=["pc"]))

    enregistrer_lieu(donnees(ville="Cotonou", publie=False), lieu)
    lieu.refresh_from_db()

    assert (lieu.ville, lieu.publie, lieu.capacite, lieu.connexion_fr, lieu.equipements) == (
        "Cotonou",
        False,
        None,
        "",
        [],
    )


def test_un_lieu_supprime_n_est_pas_recree() -> None:
    lieu = creer_lieu()
    Lieu.objects.filter(pk=lieu.pk).delete()

    with pytest.raises(LieuRefuse, match=r"^lieu : n'existe plus"):
        enregistrer_lieu(donnees(), lieu)

    assert not Lieu.objects.exists()


def test_un_refus_laisse_le_lieu_inchange() -> None:
    lieu = enregistrer_lieu(donnees())

    with pytest.raises(LieuRefuse):
        enregistrer_lieu(donnees(nom="Autre", capacite=0), lieu)

    lieu.refresh_from_db()
    assert lieu.nom == "Salle Pahou"


@pytest.mark.django_db(transaction=True)
def test_collision_d_adresse() -> None:
    def prendre_l_adresse() -> None:
        creer_lieu(slug="salle-pahou")

    with (
        avant_insertion("lieux_lieu", prendre_l_adresse),
        pytest.raises(LieuRefuse, match="adresse prise"),
    ):
        enregistrer_lieu(donnees())

    assert Lieu.objects.count() == 1
