from datetime import date

import pytest
from django.test import Client

from apps.lieux.liens import trouver
from apps.lieux.tests.fabriques import creer_lieu
from apps.liens import registre
from apps.liens.contrat import Indisponible
from apps.liens.services import creer_lien

pytestmark = pytest.mark.django_db


def test_le_lien_court_mene_au_lieu(client: Client) -> None:
    lieu = creer_lieu(nom="Cyber Akpakpa", slug="cyber-akpakpa", ville="Cotonou")
    creer_lien("l", str(lieu.pk), "akp")

    aller = client.get("/api/v1/liens/l/akp/aller")

    assert (aller.status_code, aller["Location"]) == (302, "/lieux/cyber-akpakpa")
    for langue, surtitre in (("fr", "Lieu · Cotonou"), ("en", "Venue · Cotonou")):
        reponse = client.get(f"/api/v1/liens/l/akp?langue={langue}")
        assert reponse.status_code == 200
        assert set(reponse.json()) == {"prefixe", "code", "adresse_courte", "page", "titre", "surtitre", "langue"}
        assert (reponse.json()["page"], reponse.json()["titre"], reponse.json()["surtitre"]) == (
            "/lieux/cyber-akpakpa",
            "Cyber Akpakpa",
            surtitre,
        )


def test_un_lieu_depublie_repond_introuvable_jusqu_a_sa_republication(client: Client) -> None:
    lieu = creer_lieu(publie=False)
    creer_lien("l", str(lieu.pk), "cache")

    assert client.get("/api/v1/liens/l/cache").status_code == 404
    assert client.get("/api/v1/liens/l/cache/aller").status_code == 404
    assert trouver(str(lieu.pk)) is Indisponible.NON_PUBLIE

    lieu.publie = True
    lieu.save()

    assert client.get("/api/v1/liens/l/cache").status_code == 200


@pytest.mark.parametrize("cible", ["abc", "²", "-1", "9" * 30, "999999"])
def test_une_cible_absente_ou_illisible_est_supprimee(cible: str) -> None:
    assert trouver(cible) is Indisponible.SUPPRIME


@pytest.mark.parametrize("langue", ["fr", "en"])
def test_le_lien_ne_dit_rien_du_responsable(client: Client, langue: str) -> None:
    lieu = creer_lieu(
        responsable_nom="Responsable (démo)",
        responsable_telephone="+229 01 00 00 00 01",
        responsable_courriel="contact@salle.example",
        accord_le=date(2026, 12, 1),
    )
    creer_lien("l", str(lieu.pk), "akp")

    corps = client.get(f"/api/v1/liens/l/akp?langue={langue}").content.decode()

    for contact in (lieu.responsable_nom, lieu.responsable_telephone, lieu.responsable_courriel):
        assert contact not in corps


def test_le_prefixe_l_est_celui_des_lieux() -> None:
    fournisseur = registre.fournisseur("l")

    assert fournisseur is not None
    assert fournisseur.__name__ == "apps.lieux.liens"
