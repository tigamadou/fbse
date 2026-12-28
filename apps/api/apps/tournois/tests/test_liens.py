from datetime import date
from typing import Any

import pytest
from django.test import Client

from apps.jeux.tests.fabriques import creer_jeu
from apps.liens.models import Lien
from apps.liens.services import creer_lien
from apps.tournois.liens import code_souhaite, trouver
from apps.tournois.models import Tournoi
from apps.tournois.services import (
    DonneesEpreuve,
    DonneesTournoi,
    changer_statut,
    enregistrer_tournoi,
    supprimer_brouillon,
)
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db


def donnees(**champs: Any) -> DonneesTournoi:
    valeurs: dict[str, Any] = {
        "nom_fr": "Open National",
        "nom_en": "National Open",
        "debut": date(2027, 3, 6),
        "fin": date(2027, 3, 6),
        "en_ligne": True,
        "code": "otk3",
    }
    if "epreuves" not in champs:
        valeurs["epreuves"] = [DonneesEpreuve(jeu=creer_jeu(nom="Tekken 8"))]
    return DonneesTournoi(**(valeurs | champs))


def publie(**champs: Any) -> Tournoi:
    return changer_statut(enregistrer_tournoi(donnees(**champs)), "a-venir")


def lire(client: Client, code: str, **parametres: str) -> Any:
    return client.get(f"/api/v1/liens/t/{code}", parametres)


def codes(tournoi: Tournoi) -> list[str]:
    return list(Lien.objects.filter(prefixe="t", cible=str(tournoi.pk)).values_list("code", flat=True))


def test_le_lien_d_un_tournoi_publie_se_lit_dans_les_deux_langues(client: Client) -> None:
    tournoi = publie()

    francais = lire(client, "otk3").json()
    anglais = lire(client, "otk3", langue="en").json()

    assert (francais["page"], francais["titre"], francais["surtitre"]) == (
        f"/tournois/{tournoi.slug}",
        "Open National",
        "Tournoi · Tekken 8",
    )
    assert (anglais["titre"], anglais["surtitre"], anglais["langue"]) == (
        "National Open",
        "Tournament · Tekken 8",
        "en",
    )


def test_un_tournoi_a_moitie_traduit_se_partage_en_francais(client: Client) -> None:
    publie(presentation_fr="Texte")

    corps = lire(client, "otk3", langue="en").json()

    assert (corps["titre"], corps["surtitre"], corps["langue"]) == ("Open National", "Tournoi · Tekken 8", "fr")


def test_un_tournoi_sans_jeu_garde_un_surtitre_sans_point(client: Client) -> None:
    publie().liaisons.all().delete()

    assert lire(client, "otk3").json()["surtitre"] == "Tournoi"
    assert lire(client, "otk3", langue="en").json()["surtitre"] == "Tournament"


@pytest.mark.parametrize("supprime", [False, True], ids=["brouillon", "brouillon-supprime"])
def test_un_brouillon_ne_se_distingue_pas_d_un_code_inconnu(client: Client, supprime: bool) -> None:
    tournoi = enregistrer_tournoi(donnees())
    if supprime:
        supprimer_brouillon(tournoi)

    reponse = lire(client, "otk3")
    inconnu = lire(client, "zzzz")

    assert (reponse.status_code, reponse.content) == (404, inconnu.content)
    assert inconnu.status_code == 404
    assert client.get("/api/v1/liens/t/otk3/aller").status_code == 404


def test_un_tournoi_annule_garde_son_lien(client: Client) -> None:
    changer_statut(publie(), "annule")

    assert lire(client, "otk3").status_code == 200


def test_le_lien_redirige_vers_la_page(client: Client) -> None:
    tournoi = publie()

    reponse = client.get("/api/v1/liens/t/otk3/aller")

    assert (reponse.status_code, reponse.headers["Location"]) == (302, f"/tournois/{tournoi.slug}")


@pytest.mark.parametrize("cible", ["x", "9" * 30, "999999"])
def test_une_cible_illisible_ou_absente_n_est_pas_publiee(cible: str) -> None:
    creer_lien("t", cible, "abcd")

    assert trouver(cible) == "non_publie"


def test_la_forme_du_code_se_verifie_avant_la_mise_en_minuscules() -> None:
    assert code_souhaite("OTK3") == "otk3"
    # Le signe Kelvin deviendrait « k »
    assert code_souhaite("ot\u212a3") is None


@pytest.mark.parametrize("code", ["otk3", "mal formé", None], ids=["pris", "mal-forme", "aucun"])
def test_un_code_indisponible_est_tire_au_sort(code: str | None) -> None:
    creer_lien("t", "999999", "otk3")

    tournoi = enregistrer_tournoi(donnees(code=code))

    [tire] = codes(tournoi)
    assert tire != "otk3"
    assert len(tire) == 4


def test_un_tournoi_n_a_jamais_deux_liens() -> None:
    tournoi = enregistrer_tournoi(donnees())

    enregistrer_tournoi(donnees(code="autre"), tournoi)
    changer_statut(tournoi, "a-venir")

    assert codes(tournoi) == ["otk3"]


@pytest.mark.parametrize("geste", ["statut", "reecriture"])
def test_un_tournoi_sans_lien_le_recoit_a_sa_premiere_ecriture(geste: str) -> None:
    # Une ligne écrite avant le service, comme celles que la migration reprend
    tournoi = creer_tournoi()
    assert codes(tournoi) == []

    if geste == "statut":
        changer_statut(tournoi, "en-cours")
    else:
        enregistrer_tournoi(donnees(), tournoi)

    assert len(codes(tournoi)) == 1
