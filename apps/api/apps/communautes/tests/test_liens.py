from dataclasses import replace
from typing import Any

import pytest
from django.test import Client
from django.utils import timezone

from apps.communautes.liens import code_souhaite, joindre, trouver
from apps.communautes.models import Communaute, LienDeJonction
from apps.communautes.services import DonneesCommunaute, DonneesLien, enregistrer_communaute
from apps.communautes.tests.fabriques import creer_communaute, creer_lien_de_jonction
from apps.jeux.tests.fabriques import creer_jeu
from apps.liens.contrat import Indisponible
from apps.liens.models import Lien
from apps.liens.services import ALPHABET, creer_lien

pytestmark = pytest.mark.django_db

ADRESSE = "https://chat.whatsapp.com/FactEssai"


def donnees(**champs: Any) -> DonneesCommunaute:
    valeurs: dict[str, Any] = {
        "nom": "Tekken Cotonou",
        "sigle": "TKC",
        "jeux": [creer_jeu()],
        "liens": [DonneesLien(service="wa", adresse=ADRESSE, controle_le=timezone.localdate())],
    }
    return DonneesCommunaute(**(valeurs | champs))


def code_de(communaute: Communaute) -> str:
    return Lien.objects.get(prefixe="k", cible=str(communaute.pk)).code


def aller(client: Client, service: str = "wa", code: str = "tkc") -> tuple[int, str | None]:
    """Sans suivre la redirection : aucun test ne sort vers un groupe."""
    reponse = client.get(f"/api/v1/liens/k/{code}/{service}/aller")
    return reponse.status_code, reponse.headers.get("Location")


def test_le_lien_court_mene_a_la_fiche_dans_les_deux_langues(client: Client) -> None:
    enregistrer_communaute(donnees())

    for langue, surtitre in (("fr", "Communauté"), ("en", "Community")):
        reponse = client.get(f"/api/v1/liens/k/tkc?langue={langue}")
        assert reponse.status_code == 200
        lu = reponse.json()
        assert (lu["page"], lu["titre"], lu["surtitre"]) == (
            "/communautes/tekken-cotonou",
            "Tekken Cotonou",
            surtitre,
        )
        assert ADRESSE not in reponse.content.decode()


def test_la_meme_adresse_courte_suit_le_groupe(client: Client) -> None:
    communaute = enregistrer_communaute(donnees())
    assert aller(client) == (302, ADRESSE)

    nouveau = donnees(liens=[DonneesLien(service="wa", adresse=ADRESSE + "Bis", controle_le=timezone.localdate())])
    enregistrer_communaute(nouveau, communaute)
    # Changée mais pas encore contrôlée
    assert aller(client) == (404, None)

    enregistrer_communaute(nouveau, communaute)
    assert aller(client) == (302, ADRESSE + "Bis")


def test_la_lecture_d_un_service_ne_donne_pas_l_adresse_du_groupe(client: Client) -> None:
    enregistrer_communaute(donnees())

    reponse = client.get("/api/v1/liens/k/tkc/wa")

    assert reponse.status_code == 200
    assert "chat.whatsapp.com" not in reponse.content.decode()


def test_un_lien_sans_date_de_controle_n_est_pas_joint(client: Client) -> None:
    communaute = enregistrer_communaute(donnees(liens=[DonneesLien(service="wa", adresse=ADRESSE)]))

    assert joindre(str(communaute.pk), "wa") is None
    assert aller(client) == (404, None)
    assert client.get("/api/v1/liens/k/tkc/wa").status_code == 404

    # Daté après coup : il apparaît à la requête suivante
    LienDeJonction.objects.update(controle_le=timezone.localdate())

    assert joindre(str(communaute.pk), "wa") == ADRESSE
    assert aller(client) == (302, ADRESSE)


def test_chaque_lien_court_ne_mene_qu_a_sa_communaute(client: Client) -> None:
    voisine = DonneesLien(service="wa", adresse=ADRESSE + "Voisine", controle_le=timezone.localdate())
    enregistrer_communaute(donnees())
    enregistrer_communaute(donnees(nom="Football Parakou", sigle="FPK", liens=[voisine]))

    for code, page, groupe in (
        ("tkc", "/communautes/tekken-cotonou", ADRESSE),
        ("fpk", "/communautes/football-parakou", ADRESSE + "Voisine"),
    ):
        assert client.get(f"/api/v1/liens/k/{code}").json()["page"] == page
        assert aller(client, code=code) == (302, groupe)


def test_le_groupe_d_une_autre_communaute_ne_remplace_pas_un_lien_absent(client: Client) -> None:
    enregistrer_communaute(donnees())
    enregistrer_communaute(donnees(nom="Football Parakou", sigle="FPK", liens=[]))

    assert aller(client, code="fpk") == (404, None)


@pytest.mark.parametrize("service", ["dc", "zz"])
def test_un_service_que_la_communaute_n_a_pas_est_introuvable(client: Client, service: str) -> None:
    enregistrer_communaute(donnees())

    assert aller(client, service) == (404, None)


def test_une_communaute_non_publiee_est_introuvable(client: Client) -> None:
    communaute = enregistrer_communaute(donnees(publiee=False))

    assert trouver(str(communaute.pk)) is Indisponible.NON_PUBLIE
    assert joindre(str(communaute.pk), "wa") is None
    assert aller(client) == (404, None)
    assert client.get("/api/v1/liens/k/tkc").status_code == 404
    assert client.get("/api/v1/liens/k/tkc/aller").status_code == 404


@pytest.mark.parametrize("cible", ["x", "²", "-1", "9" * 30, "999999999"])
def test_une_cible_absente_ou_illisible_n_est_pas_publiee(cible: str) -> None:
    assert trouver(cible) is Indisponible.NON_PUBLIE
    assert joindre(cible, "wa") is None


def test_une_adresse_interdite_ecrite_dans_la_base_ne_redirige_pas(client: Client) -> None:
    communaute = creer_communaute()
    creer_lien_de_jonction(communaute, service="fb", adresse="https://facebook.com/l.php?u=x")
    creer_lien("k", str(communaute.pk), "tkc")

    assert aller(client, "fb") == (404, None)


@pytest.mark.parametrize("sigle", ["T", "T K"])
def test_un_sigle_qui_n_a_pas_la_forme_d_un_code_en_tire_un(sigle: str) -> None:
    code = code_de(enregistrer_communaute(donnees(sigle=sigle)))

    assert len(code) == 4
    assert set(code) <= set(ALPHABET)


def test_un_code_deja_pris_en_tire_un_autre() -> None:
    premiere = enregistrer_communaute(donnees())
    seconde = enregistrer_communaute(donnees())

    assert code_de(premiere) == "tkc"
    assert code_de(seconde) != "tkc"
    assert len(code_de(seconde)) == 4


def test_le_signe_kelvin_ne_fait_pas_un_code() -> None:
    assert code_souhaite("\u212aO") is None
    assert code_souhaite("KO") == "ko"


def test_la_reecriture_cree_le_lien_court_manquant_et_n_en_cree_qu_un() -> None:
    communaute = creer_communaute()
    saisie = donnees()

    enregistrer_communaute(saisie, communaute)
    enregistrer_communaute(replace(saisie, sigle="AUT"), communaute)

    assert list(Lien.objects.filter(prefixe="k").values_list("cible", "code")) == [(str(communaute.pk), "tkc")]
