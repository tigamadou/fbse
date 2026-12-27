"""L'annuaire des lieux (spec 3c, § 5, § 9)."""

from typing import Any
from urllib.parse import urlencode

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.images.serializers import ImageSerializer
from apps.lieux.models import Lieu
from apps.lieux.tests.fabriques import creer_lieu, creer_photo
from apps.selections.tests.fabriques import creer_image
from apps.tournois.models import Tournoi
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db

Statut = Tournoi.Statut


def lire(client: Client, **criteres: str) -> Any:
    reponse = client.get(f"/api/v1/lieux?{urlencode(criteres)}")
    assert reponse.status_code == 200
    return reponse.json()


def noms(client: Client, **criteres: str) -> list[str]:
    return [ligne["nom"] for ligne in lire(client, **criteres)["lieux"]]


def test_une_base_vide(client: Client) -> None:
    annuaire = lire(client, page="99")

    assert (annuaire["base"], annuaire["total"], annuaire["departements"], annuaire["page"]) == (0, 0, 0, 1)
    assert (annuaire["par_page"], annuaire["lieux"], annuaire["filtres"]["villes"]) == (12, [], [])


def test_la_ligne_et_les_choix_des_filtres(client: Client) -> None:
    lieu = creer_lieu(nom="Salle", slug="salle", capacite=80, postes=24, equipements=["pc"])
    image = creer_image()
    creer_photo(lieu, image, description_fr="Façade", description_en="Front")
    creer_photo(lieu, creer_image(), description_fr="Seconde")
    creer_tournoi(lieu_accueil=lieu, statut=Statut.EN_COURS)
    creer_tournoi(lieu_accueil=lieu, statut=Statut.TERMINE)
    creer_tournoi(lieu_accueil=lieu, statut=Statut.A_VENIR)

    annuaire = lire(client)

    assert annuaire["lieux"] == [
        {
            "slug": "salle",
            "nom": "Salle",
            "ville": "Cotonou",
            "departement": {"cle": "littoral", "nom": "Littoral"},
            "capacite": 80,
            "postes": 24,
            "tournois": 2,
            "photo": {"image": ImageSerializer(image).data, "description": "Façade", "langue": "fr"},
        }
    ]
    assert lire(client, langue="en")["lieux"][0]["photo"]["description"] == "Front"
    filtres = annuaire["filtres"]
    assert len(filtres["departements"]) == 12
    assert filtres["departements"][0] == {"cle": "alibori", "nom": "Alibori"}
    assert filtres["villes"] == ["Cotonou"]
    assert filtres["equipements"] == list(Lieu.Equipement.values)


def test_un_lieu_nu(client: Client) -> None:
    creer_lieu()

    ligne = lire(client)["lieux"][0]

    assert (ligne["capacite"], ligne["postes"], ligne["tournois"], ligne["photo"]) == (None, None, 0, None)


def test_un_lieu_non_publie_est_absent_partout(client: Client) -> None:
    creer_lieu(nom="Visible")
    creer_lieu(nom="Caché", ville="Lokossa", departement="mono", publie=False)

    annuaire = lire(client)

    assert (annuaire["base"], annuaire["total"], annuaire["departements"]) == (1, 1, 1)
    assert annuaire["filtres"]["villes"] == ["Cotonou"]
    assert noms(client, q="Caché") == noms(client, ville="Cotonou", q="Caché") == []


def test_les_villes_sont_proposees_une_fois_sans_accent_ni_casse_pour_le_tri(client: Client) -> None:
    for ville in ("Zè", "Ékpè", "abomey", "Zè"):
        creer_lieu(ville=ville)

    assert lire(client)["filtres"]["villes"] == ["abomey", "Ékpè", "Zè"]


@pytest.fixture
def parc() -> None:
    creer_lieu(nom="Arène", departement="littoral", ville="Cotonou", capacite=50, equipements=["pc"])
    creer_lieu(nom="Bibliothèque", departement="oueme", ville="Porto-Novo", capacite=300, equipements=["pc", "scene"])
    creer_lieu(nom="Centre Été", departement="borgou", ville="Parakou", capacite=1000, equipements=["scene"])
    creer_lieu(nom="Dojo", departement="littoral", ville="Cotonou")


@pytest.mark.parametrize(
    ("criteres", "attendus"),
    [
        ({"q": "ete"}, ["Centre Été"]),
        ({"q": "CENTRE ét"}, ["Centre Été"]),
        ({"q": "%"}, []),
        ({"q": "_"}, []),
        ({"q": "\x00"}, ["Arène", "Bibliothèque", "Centre Été", "Dojo"]),
        ({"q": "a" * 300}, []),
        ({"departement": "littoral"}, ["Arène", "Dojo"]),
        ({"departement": "nulle-part"}, ["Arène", "Bibliothèque", "Centre Été", "Dojo"]),
        ({"ville": "Parakou"}, ["Centre Été"]),
        ({"ville": "Ailleurs"}, ["Arène", "Bibliothèque", "Centre Été", "Dojo"]),
        ({"capacite": "50"}, ["Arène", "Bibliothèque", "Centre Été"]),
        ({"capacite": "100"}, ["Bibliothèque", "Centre Été"]),
        ({"capacite": "1000"}, ["Centre Été"]),
        ({"capacite": "99"}, ["Arène", "Bibliothèque", "Centre Été", "Dojo"]),
        ({"equipement": "scene"}, ["Bibliothèque", "Centre Été"]),
        ({"equipement": "x"}, ["Arène", "Bibliothèque", "Centre Été", "Dojo"]),
        ({"departement": "littoral", "equipement": "pc", "capacite": "50", "ville": "Cotonou", "q": "a"}, ["Arène"]),
    ],
)
def test_la_recherche_et_les_filtres(client: Client, parc: None, criteres: dict[str, str], attendus: list[str]) -> None:
    annuaire = lire(client, **criteres)

    assert [ligne["nom"] for ligne in annuaire["lieux"]] == attendus
    assert (annuaire["base"], annuaire["total"], annuaire["departements"]) == (4, len(attendus), 3)


def test_le_tri_par_tournois_puis_par_nom(client: Client) -> None:
    lieux = {nom: creer_lieu(nom=nom) for nom in ("beta", "Émile", "Alpha", "delta")}
    for nom, nombre in (("delta", 2), ("Émile", 1)):
        for _ in range(nombre):
            creer_tournoi(lieu_accueil=lieux[nom], statut=Statut.TERMINE)
    creer_tournoi(lieu_accueil=lieux["beta"], statut=Statut.A_VENIR)

    assert noms(client) == noms(client, tri="autre") == ["delta", "Émile", "Alpha", "beta"]
    assert noms(client, tri="nom") == ["Alpha", "beta", "delta", "Émile"]


def test_les_homonymes_se_suivent_par_adresse(client: Client) -> None:
    creer_lieu(nom="Salle", slug="salle-2")
    creer_lieu(nom="Salle", slug="salle")

    assert [ligne["slug"] for ligne in lire(client, tri="nom")["lieux"]] == ["salle", "salle-2"]


@pytest.mark.parametrize(("page", "servie", "nombre"), [("", 1, 12), ("2", 2, 1), ("99", 2, 1), ("x", 1, 12)])
def test_la_pagination_par_douze(client: Client, page: str, servie: int, nombre: int) -> None:
    for _ in range(13):
        creer_lieu()

    annuaire = lire(client, page=page)

    assert (annuaire["page"], len(annuaire["lieux"]), annuaire["total"]) == (servie, nombre, 13)


def test_le_nombre_de_requetes_ne_depend_pas_du_volume(client: Client) -> None:
    image = creer_image()

    def ajouter() -> None:
        lieu = creer_lieu()
        creer_photo(lieu, image)
        creer_photo(lieu, image)
        creer_tournoi(lieu_accueil=lieu, statut=Statut.TERMINE)

    def requetes() -> int:
        with CaptureQueriesContext(connection) as faites:
            lire(client, langue="en")
        return len(faites)

    ajouter()
    avec_un = requetes()
    for _ in range(11):
        ajouter()

    assert requetes() == avec_un


def test_en_anglais_la_photo_d_une_ligne_sans_traduction_est_servie_en_francais(client: Client) -> None:
    creer_photo(creer_lieu(nom="Alpha"), description_fr="Façade", description_en="Front")
    creer_photo(creer_lieu(nom="Beta"), description_fr="Scène")

    lignes = lire(client, langue="en")["lieux"]

    assert [(ligne["photo"]["description"], ligne["photo"]["langue"]) for ligne in lignes] == [
        ("Front", "en"),
        ("Scène", "fr"),
    ]
