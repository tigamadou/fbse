"""L'annuaire des communautés (spec 3c, § 6, § 9)."""

from datetime import date
from typing import Any
from urllib.parse import urlencode

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.communautes.tests.fabriques import creer_communaute, creer_lien_de_jonction
from apps.jeux.services import desactiver
from apps.jeux.tests.fabriques import creer_jeu
from apps.liens.services import creer_lien

pytestmark = pytest.mark.django_db

GROUPES = ("chat.whatsapp", "discord.gg", "t.me")


def lire(client: Client, **criteres: str) -> Any:
    reponse = client.get(f"/api/v1/communautes?{urlencode(criteres)}")
    assert reponse.status_code == 200
    return reponse.json()


def noms(client: Client, **criteres: str) -> list[str]:
    return [ligne["nom"] for ligne in lire(client, **criteres)["communautes"]]


def test_une_base_vide(client: Client) -> None:
    annuaire = lire(client, page="99")

    assert {cle: annuaire[cle] for cle in ("base", "total", "page", "par_page", "membres", "departements")} == {
        "base": 0,
        "total": 0,
        "page": 1,
        "par_page": 12,
        "membres": 0,
        "departements": 0,
    }
    assert (annuaire["communautes"], annuaire["filtres"]["jeux"], annuaire["filtres"]["villes"]) == ([], [], [])


def test_la_ligne_entiere(client: Client) -> None:
    premier = creer_jeu(slug="tekken-8", nom="Tekken 8", code="TK8", ordre=2)
    second = creer_jeu(slug="sf6", nom="SF6", code="SF6", ordre=1)
    communaute = creer_communaute(
        jeux=[premier, second],
        nom="Tekken Cotonou",
        slug="tekken-cotonou",
        sigle="TKC",
        ville="Cotonou",
        departement="littoral",
        type="feminine",
        membres=312,
    )
    creer_lien_de_jonction(communaute, service="dc", adresse="https://discord.gg/Factice")
    creer_lien_de_jonction(communaute, service="wa")
    creer_lien_de_jonction(communaute, service="tg", controle_le=None)
    creer_lien("k", str(communaute.pk), "ancien")
    creer_lien("k", str(communaute.pk), "tkc")

    assert lire(client)["communautes"] == [
        {
            "slug": "tekken-cotonou",
            "nom": "Tekken Cotonou",
            "sigle": "TKC",
            "jeux": [
                {"slug": "tekken-8", "nom": "Tekken 8", "code": "TK8"},
                {"slug": "sf6", "nom": "SF6", "code": "SF6"},
            ],
            "ville": "Cotonou",
            "departement": {"cle": "littoral", "nom": "Littoral"},
            "type": "feminine",
            "membres": 312,
            "plateformes": [{"service": "dc", "nom": "Discord"}, {"service": "wa", "nom": "WhatsApp"}],
            "lien": {"prefixe": "k", "code": "tkc"},
        }
    ]


def test_une_communaute_nationale_sans_lien(client: Client) -> None:
    creer_communaute(ville="", departement="")

    ligne = lire(client)["communautes"][0]

    assert (ligne["ville"], ligne["departement"], ligne["plateformes"]) == (None, None, [])
    assert ligne["lien"] == {"prefixe": "k", "code": ""}


def test_les_totaux_et_les_choix_ignorent_les_non_publiees_et_les_filtres(client: Client) -> None:
    jeu = creer_jeu()
    creer_communaute(jeu=jeu, nom="Une", membres=10)
    creer_communaute(jeu=jeu, nom="Deux", membres=20, ville="Zè", departement="atlantique")
    creer_communaute(jeu=jeu, nom="Nationale", membres=30, ville="", departement="")
    creer_communaute(jeu=jeu, nom="Cachée", membres=1000, ville="Lokossa", departement="mono", publiee=False)

    for criteres in ({}, {"q": "Une"}):
        annuaire = lire(client, **criteres)
        assert (annuaire["base"], annuaire["membres"], annuaire["departements"]) == (3, 60, 2)
        assert annuaire["filtres"]["villes"] == ["Cotonou", "Zè"]
        assert len(annuaire["filtres"]["departements"]) == 12
    assert noms(client, q="Cachée") == []


@pytest.fixture
def parc() -> None:
    tekken = creer_jeu(slug="tekken", ordre=1)
    mlbb = creer_jeu(slug="mlbb", ordre=2)
    retire = creer_jeu(slug="retire", ordre=3)
    creer_communaute(jeux=[tekken, mlbb], nom="Alpha Été", sigle="AAA", membres=10)
    creer_communaute(
        jeux=[mlbb], nom="beta", sigle="ZZZ", membres=30, ville="Parakou", departement="borgou", type="scolaire"
    )
    creer_communaute(jeux=[tekken], nom="Gamma", sigle="GG", membres=30, ville="", departement="")
    creer_communaute(jeux=[retire], nom="Delta", sigle="DD", membres=5)
    desactiver(retire)


TOUTES = ["beta", "Gamma", "Alpha Été", "Delta"]


@pytest.mark.parametrize(
    ("criteres", "attendues"),
    [
        ({}, TOUTES),
        ({"q": "ete"}, ["Alpha Été"]),
        ({"q": "zzz"}, ["beta"]),
        ({"q": "%"}, []),
        ({"q": "\x00"}, TOUTES),
        ({"q": "a" * 300}, []),
        ({"jeu": "tekken"}, ["Gamma", "Alpha Été"]),
        ({"jeu": "retire"}, TOUTES),
        ({"jeu": "inconnu"}, TOUTES),
        ({"ville": "Parakou"}, ["beta"]),
        ({"ville": "Ailleurs"}, TOUTES),
        ({"ville": "Cotonou"}, ["Alpha Été", "Delta"]),
        ({"departement": "littoral"}, ["Alpha Été", "Delta"]),
        ({"departement": "nulle-part"}, TOUTES),
        ({"type": "scolaire"}, ["beta"]),
        ({"type": "x"}, TOUTES),
        ({"jeu": "mlbb", "ville": "Parakou", "departement": "borgou", "type": "scolaire", "q": "be"}, ["beta"]),
    ],
)
def test_la_recherche_et_les_filtres(
    client: Client, parc: None, criteres: dict[str, str], attendues: list[str]
) -> None:
    annuaire = lire(client, **criteres)

    assert [ligne["nom"] for ligne in annuaire["communautes"]] == attendues
    assert (annuaire["total"], annuaire["membres"], annuaire["departements"]) == (len(attendues), 75, 2)


def test_un_jeu_desactive_est_absent_des_choix_et_cite_dans_les_lignes(client: Client, parc: None) -> None:
    annuaire = lire(client, q="Delta")

    assert [jeu["slug"] for jeu in annuaire["filtres"]["jeux"]] == ["tekken", "mlbb"]
    assert [jeu["slug"] for jeu in annuaire["communautes"][0]["jeux"]] == ["retire"]


def test_les_tris(client: Client, parc: None) -> None:
    assert noms(client, tri="autre") == TOUTES
    assert noms(client, tri="nom") == ["Alpha Été", "beta", "Delta", "Gamma"]


@pytest.mark.parametrize(("page", "servie", "nombre"), [("", 1, 12), ("2", 2, 1), ("99", 2, 1)])
def test_la_pagination_par_douze(client: Client, page: str, servie: int, nombre: int) -> None:
    jeu = creer_jeu()
    for _ in range(13):
        creer_communaute(jeu=jeu)

    annuaire = lire(client, page=page)

    assert (annuaire["page"], len(annuaire["communautes"]), annuaire["total"]) == (servie, nombre, 13)


def test_aucune_adresse_de_groupe_et_un_lien_date_apparait_aussitot(client: Client) -> None:
    communaute = creer_communaute()
    for service, adresse in (
        ("wa", "https://chat.whatsapp.com/Factice"),
        ("dc", "https://discord.gg/Factice"),
        ("tg", "https://t.me/factice"),
    ):
        lien = creer_lien_de_jonction(communaute, service=service, adresse=adresse, controle_le=None)

    reponse = client.get("/api/v1/communautes")

    for groupe in GROUPES:
        assert groupe not in reponse.content.decode()
        assert all(groupe not in valeur for valeur in reponse.headers.values())
    assert reponse.json()["communautes"][0]["plateformes"] == []

    lien.controle_le = date(2026, 1, 1)
    lien.save()

    assert lire(client)["communautes"][0]["plateformes"] == [{"service": "tg", "nom": "Telegram"}]


def test_les_etats_et_les_methodes(client: Client) -> None:
    assert client.get("/api/v1/etats/communautes").status_code == 204
    creer_communaute()
    reponse = client.get("/api/v1/etats/communautes")

    assert (reponse.status_code, reponse.content) == (204, b"")
    assert "no-store" in reponse["Cache-Control"]
    assert "no-store" in client.get("/api/v1/communautes")["Cache-Control"]
    for adresse in ("communautes", "etats/communautes"):
        assert client.post(f"/api/v1/{adresse}").status_code == 405


def test_le_nombre_de_requetes_ne_depend_pas_du_volume(client: Client) -> None:
    jeux = [creer_jeu(), creer_jeu()]

    def ajouter() -> None:
        communaute = creer_communaute(jeux=jeux)
        creer_lien_de_jonction(communaute, service="wa")
        creer_lien_de_jonction(communaute, service="dc")
        creer_lien("k", str(communaute.pk), None)

    def requetes() -> int:
        with CaptureQueriesContext(connection) as faites:
            lire(client)
        return len(faites)

    ajouter()
    avec_un = requetes()
    for _ in range(11):
        ajouter()

    assert requetes() == avec_un


@pytest.mark.parametrize("tri", ["", "nom"], ids=["membres", "nom"])
def test_les_homonymes_se_suivent_par_adresse(client: Client, tri: str) -> None:
    for slug in ("club-3", "club-2", "club"):
        creer_communaute(nom="Club", slug=slug, membres=10)

    assert [ligne["slug"] for ligne in lire(client, tri=tri)["communautes"]] == ["club", "club-2", "club-3"]
