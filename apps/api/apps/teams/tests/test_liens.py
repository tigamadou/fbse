from typing import Any

import pytest
from django.test import Client

from apps.liens.contrat import Indisponible
from apps.liens.models import Lien
from apps.liens.services import ALPHABET, creer_lien
from apps.teams.liens import trouver
from apps.teams.services import DonneesTeam, enregistrer_team

pytestmark = pytest.mark.django_db


def donnees(**champs: Any) -> DonneesTeam:
    valeurs: dict[str, Any] = {"nom": "Cotonou Titans", "tag": "CTN", "ville": "Cotonou", "departement": "littoral"}
    return DonneesTeam(**(valeurs | champs))


def test_le_lien_court_mene_a_la_team(client: Client) -> None:
    enregistrer_team(donnees())

    aller = client.get("/api/v1/liens/e/ctn/aller")

    assert (aller.status_code, aller["Location"]) == (302, "/teams/cotonou-titans")
    for langue in ("fr", "en"):
        reponse = client.get(f"/api/v1/liens/e/ctn?langue={langue}").json()
        assert (reponse["titre"], reponse["surtitre"]) == ("Cotonou Titans", "Team")


def test_un_tag_deja_pris_par_un_lien_donne_un_code_tire(client: Client) -> None:
    creer_lien("e", "0", "ctn")

    team = enregistrer_team(donnees())

    code = Lien.objects.get(prefixe="e", cible=str(team.pk)).code
    assert len(code) == 4
    assert set(code) <= set(ALPHABET)


def test_l_ancien_code_reste_apres_un_changement_de_tag(client: Client) -> None:
    team = enregistrer_team(donnees())

    enregistrer_team(donnees(tag="TTN"), team)

    assert client.get("/api/v1/liens/e/ctn/aller").status_code == 302
    assert Lien.objects.filter(prefixe="e").count() == 1


def test_une_team_supprimee_repond_introuvable(client: Client) -> None:
    enregistrer_team(donnees()).delete()

    assert client.get("/api/v1/liens/e/ctn/aller").status_code == 404
    assert client.get("/api/v1/liens/e/ctn").status_code == 404


@pytest.mark.parametrize("cible", ["x", "²", "-1", "9" * 30, "999999999"])
def test_une_cible_absente_ou_illisible_n_est_pas_publiee(cible: str) -> None:
    assert trouver(cible) is Indisponible.NON_PUBLIE
