"""Le lien « b » d'un tournoi : le code de « t », publié dès qu'une épreuve est tirée."""

from datetime import date
from typing import Any

import pytest
from django.test import Client
from django.utils import timezone

from apps.jeux.tests.fabriques import creer_jeu
from apps.liens.models import Lien
from apps.liens.services import CodeDejaPris, creer_lien
from apps.matchs.liens import trouver
from apps.tournois.models import Tournoi, TournoiJeu
from apps.tournois.services import DonneesEpreuve, DonneesTournoi, changer_statut, enregistrer_tournoi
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


def liens(tournoi: Tournoi) -> list[tuple[str, str]]:
    return list(Lien.objects.filter(cible=str(tournoi.pk)).order_by("prefixe").values_list("prefixe", "code"))


def tirer_par_fabrique(tournoi: Tournoi) -> None:
    TournoiJeu.objects.filter(tournoi=tournoi).update(tirage_le=timezone.now())


def lire(client: Client, **parametres: str) -> Any:
    return client.get("/api/v1/liens/b/otk3", parametres)


def test_un_tournoi_recoit_les_deux_liens_une_seule_fois() -> None:
    tournoi = enregistrer_tournoi(donnees())

    enregistrer_tournoi(donnees(code="autre"), tournoi)
    changer_statut(tournoi, "a-venir")

    assert liens(tournoi) == [("b", "otk3"), ("t", "otk3")]


@pytest.mark.parametrize("geste", ["statut", "reecriture"])
def test_un_tournoi_sans_lien_b_recoit_le_code_de_son_lien_t(geste: str) -> None:
    tournoi = creer_tournoi()
    creer_lien("t", str(tournoi.pk), "ancien")

    if geste == "statut":
        changer_statut(tournoi, "en-cours")
    else:
        enregistrer_tournoi(donnees(), tournoi)

    assert liens(tournoi) == [("b", "ancien"), ("t", "ancien")]


def test_un_code_b_pris_par_une_autre_cible_remonte() -> None:
    creer_lien("b", "999999", "otk3")

    with pytest.raises(CodeDejaPris):
        enregistrer_tournoi(donnees())

    assert not Tournoi.objects.exists()
    assert list(Lien.objects.values_list("prefixe", "cible")) == [("b", "999999")]


@pytest.mark.parametrize("cas", ["brouillon", "sans-tirage"])
def test_le_bracket_n_est_pas_publie_avant_le_tirage(client: Client, cas: str) -> None:
    tournoi = enregistrer_tournoi(donnees())
    if cas == "brouillon":
        tirer_par_fabrique(tournoi)
    else:
        changer_statut(tournoi, "a-venir")

    assert lire(client).status_code == 404


def test_le_bracket_tire_se_lit_dans_les_deux_langues(client: Client) -> None:
    tournoi = changer_statut(enregistrer_tournoi(donnees()), "a-venir")
    tirer_par_fabrique(tournoi)

    francais = lire(client).json()
    anglais = lire(client, langue="en").json()

    assert (francais["page"], francais["titre"], francais["surtitre"]) == (
        f"/tournois/{tournoi.slug}/bracket",
        "Open National",
        "Bracket · Tekken 8",
    )
    assert (anglais["titre"], anglais["surtitre"], anglais["langue"]) == ("National Open", "Bracket · Tekken 8", "en")


def test_un_tournoi_a_moitie_traduit_se_partage_en_francais(client: Client) -> None:
    tournoi = changer_statut(enregistrer_tournoi(donnees(presentation_fr="Texte")), "a-venir")
    tirer_par_fabrique(tournoi)

    corps = lire(client, langue="en").json()

    assert (corps["titre"], corps["langue"]) == ("Open National", "fr")


@pytest.mark.parametrize("cible", ["x", "9" * 30, "999999"])
def test_une_cible_illisible_ou_absente_n_est_pas_publiee(cible: str) -> None:
    assert trouver(cible) == "non_publie"
