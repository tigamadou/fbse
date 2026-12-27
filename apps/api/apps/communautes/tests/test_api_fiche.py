"""La fiche d'une communauté et son état (spec 3c, § 6)."""

from datetime import date, timedelta
from typing import Any

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext
from django.utils import timezone

from apps.communautes.tests.fabriques import creer_communaute, creer_lien_de_jonction
from apps.images.serializers import ImageSerializer
from apps.jeux.tests.fabriques import creer_jeu
from apps.liens.services import creer_lien
from apps.lieux.tests.fabriques import creer_lieu
from apps.selections.tests.fabriques import creer_image
from apps.tournois.models import Tournoi
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db

Statut = Tournoi.Statut


def lire(client: Client, slug: str, langue: str = "fr") -> Any:
    reponse = client.get(f"/api/v1/communautes/{slug}?langue={langue}")
    assert reponse.status_code == 200
    return reponse.json()


def jour(decalage: int) -> dict[str, Any]:
    debut = timezone.localdate() + timedelta(days=decalage)
    return {"debut": debut, "fin": debut + timedelta(days=1)}


def test_la_fiche_complete(client: Client) -> None:
    jeu = creer_jeu(slug="tekken-8", nom="Tekken 8", code="TK8")
    image = creer_image()
    lieu = creer_lieu(slug="cyber", nom="Cyber")
    communaute = creer_communaute(
        jeu=jeu,
        nom="Tekken Cotonou",
        slug="tkc",
        sigle="TKC",
        membres=312,
        creation=2023,
        lieu_habituel=lieu,
        image=image,
        presentation_fr="Bonjour",
        presentation_en="Hello",
    )
    creer_lien_de_jonction(
        communaute,
        service="wa",
        precision_fr="Validation",
        precision_en="Approval",
        controle_le=date(2026, 3, 1),
    )
    creer_lien_de_jonction(communaute, service="tg", controle_le=None)
    creer_lien("k", str(communaute.pk), "tkc")
    similaire = creer_communaute(jeu=jeu, nom="Voisine", slug="voisine", sigle="VO", ville="", departement="")
    passe = creer_tournoi(communaute=communaute, statut=Statut.TERMINE, slug="passe", nom_fr="Passé", **jour(-9))
    a_venir = creer_tournoi(communaute=communaute, slug="bientot", nom_fr="Bientôt", **jour(9))
    creer_tournoi(communaute=communaute, statut=Statut.BROUILLON)
    creer_tournoi(communaute=communaute, statut=Statut.ANNULE)

    def cite(tournoi: Tournoi) -> dict[str, Any]:
        return {
            "slug": tournoi.slug,
            "nom": tournoi.nom_fr,
            "langue": "fr",
            "debut": tournoi.debut.isoformat(),
            "fin": tournoi.fin.isoformat(),
        }

    tekken = {"slug": "tekken-8", "nom": "Tekken 8", "code": "TK8"}
    assert lire(client, "tkc") == {
        "slug": "tkc",
        "nom": "Tekken Cotonou",
        "sigle": "TKC",
        "jeux": [tekken],
        "ville": "Cotonou",
        "departement": {"cle": "littoral", "nom": "Littoral"},
        "type": "joueurs",
        "membres": 312,
        "lien": {"prefixe": "k", "code": "tkc"},
        "image": ImageSerializer(image).data,
        "presentation": "Bonjour",
        "langue": "fr",
        "creation": 2023,
        "lieu": {"slug": "cyber", "nom": "Cyber"},
        "liens": [{"service": "wa", "nom": "WhatsApp", "precision": "Validation", "controle": "2026-03-01"}],
        "tournois": {
            "nombre": 1,
            "a_venir": [cite(a_venir) | {"lieu": "Cotonou", "statut": "a-venir"}],
            "passes": [cite(passe)],
        },
        "similaires": [
            {
                "slug": similaire.slug,
                "nom": "Voisine",
                "sigle": "VO",
                "jeux": [tekken],
                "ville": None,
                "departement": None,
                "type": "joueurs",
                "membres": 0,
                "plateformes": [],
                "lien": {"prefixe": "k", "code": ""},
            }
        ],
    }


def test_la_fiche_nue(client: Client) -> None:
    jeu = creer_jeu(slug="cr", nom="CR", code="CR")
    creer_communaute(jeu=jeu, nom="Nue", slug="nue", sigle="NU", ville="", departement="")

    assert lire(client, "nue") == {
        "slug": "nue",
        "nom": "Nue",
        "sigle": "NU",
        "jeux": [{"slug": "cr", "nom": "CR", "code": "CR"}],
        "ville": None,
        "departement": None,
        "type": "joueurs",
        "membres": 0,
        "lien": {"prefixe": "k", "code": ""},
        "image": None,
        "presentation": "",
        "langue": "fr",
        "creation": None,
        "lieu": None,
        "liens": [],
        "tournois": {"nombre": 0, "a_venir": [], "passes": []},
        "similaires": [],
    }


@pytest.mark.parametrize("slug", ["cachee", "inconnue"])
def test_non_publiee_ou_inconnue_est_introuvable(client: Client, slug: str) -> None:
    creer_communaute(slug="cachee", publiee=False)

    reponse = client.get(f"/api/v1/communautes/{slug}")

    assert (reponse.status_code, reponse.json()) == (404, {"detail": "introuvable"})
    assert "no-store" in reponse["Cache-Control"]
    etat = client.get(f"/api/v1/etats/communautes/{slug}")
    assert (etat.status_code, etat.content) == (404, b"")


def test_l_etat_d_une_fiche(client: Client) -> None:
    creer_communaute(slug="ici")

    reponse = client.get("/api/v1/etats/communautes/ici")

    assert (reponse.status_code, reponse.content) == (204, b"")
    assert "no-store" in reponse["Cache-Control"]
    for adresse in ("communautes/ici", "etats/communautes/ici"):
        assert client.post(f"/api/v1/{adresse}").status_code == 405
    assert client.get("/api/v1/communautes/ici?langue=de").status_code == 400


def test_un_lieu_non_publie_n_est_ni_lie_ni_nomme(client: Client) -> None:
    lieu = creer_lieu(nom="Salle Cachée Reconnaissable", publie=False)
    creer_communaute(slug="ici", lieu_habituel=lieu)

    reponse = client.get("/api/v1/communautes/ici")

    assert reponse.json()["lieu"] is None
    assert "Reconnaissable" not in reponse.content.decode()


@pytest.mark.parametrize(
    ("presentation_en", "precision_en", "attendue"),
    [("Hello", "Approval", "en"), ("", "Approval", "fr"), ("Hello", "", "fr")],
)
def test_la_presentation_et_les_precisions_ont_la_meme_langue(
    client: Client, presentation_en: str, precision_en: str, attendue: str
) -> None:
    communaute = creer_communaute(slug="ici", presentation_fr="Bonjour", presentation_en=presentation_en)
    creer_lien_de_jonction(communaute, service="wa", precision_fr="Validation", precision_en=precision_en)
    # Sans précision : rien à traduire
    creer_lien_de_jonction(communaute, service="dc")

    fiche = lire(client, "ici", "en")

    francais = attendue == "fr"
    assert fiche["langue"] == attendue
    assert fiche["presentation"] == ("Bonjour" if francais else "Hello")
    assert [lien["precision"] for lien in fiche["liens"]] == ["Validation" if francais else "Approval", ""]


def noms_similaires(client: Client, slug: str) -> list[str]:
    return [ligne["nom"] for ligne in lire(client, slug)["similaires"]]


def test_le_meme_jeu_passe_avant_le_meme_departement(client: Client) -> None:
    jeu = creer_jeu()
    creer_communaute(jeu=jeu, slug="ici")
    creer_communaute(nom="Grande du département", membres=900)
    creer_communaute(jeu=jeu, nom="Petite du même jeu", membres=1, ville="", departement="")

    assert noms_similaires(client, "ici") == ["Petite du même jeu", "Grande du département"]


def test_trois_similaires_au_plus_les_plus_grandes_d_abord(client: Client) -> None:
    jeu = creer_jeu()
    creer_communaute(jeu=jeu, slug="ici", membres=10_000)
    for nom, membres in (("beta", 5), ("Alpha", 5), ("Une", 9), ("Petite", 1)):
        creer_communaute(jeu=jeu, nom=nom, membres=membres)
    creer_communaute(jeu=jeu, nom="Cachée", membres=999, publiee=False)

    assert noms_similaires(client, "ici") == ["Une", "Alpha", "beta"]


def test_un_departement_vide_ne_rapproche_personne(client: Client) -> None:
    creer_communaute(slug="ici", ville="", departement="")
    creer_communaute(nom="Autre nationale", ville="", departement="")

    assert noms_similaires(client, "ici") == []


def test_le_nombre_de_requetes_ne_depend_pas_du_volume(client: Client) -> None:
    jeux = [creer_jeu(), creer_jeu()]
    communaute = creer_communaute(jeu=jeux[0], slug="ici")

    def ajouter(service: str) -> None:
        creer_lien_de_jonction(communaute, service=service)
        voisine = creer_communaute(jeux=jeux)
        creer_lien_de_jonction(voisine, service="wa")
        creer_lien("k", str(voisine.pk), None)
        creer_tournoi(communaute=communaute, **jour(5))
        creer_tournoi(communaute=communaute, statut=Statut.TERMINE, **jour(-5))

    def requetes() -> int:
        with CaptureQueriesContext(connection) as faites:
            lire(client, "ici", "en")
        return len(faites)

    ajouter("wa")
    avec_un = requetes()
    for service in ("dc", "tg", "fb", "tt", "ig"):
        ajouter(service)

    assert requetes() == avec_un


def test_les_similaires_homonymes_se_suivent_par_adresse(client: Client) -> None:
    jeu = creer_jeu()
    creer_communaute(jeu=jeu, slug="ici")
    for slug in ("club-3", "club-2", "club"):
        creer_communaute(jeu=jeu, nom="Club", slug=slug, membres=10)

    assert [ligne["slug"] for ligne in lire(client, "ici")["similaires"]] == ["club", "club-2", "club-3"]
