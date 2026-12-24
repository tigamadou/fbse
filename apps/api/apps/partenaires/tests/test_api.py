from typing import Any

import pytest
from django.db import OperationalError, connection
from django.test import Client
from django.test.utils import CaptureQueriesContext
from pytest_django import DjangoAssertNumQueries

from apps.images.demo import photo_demo
from apps.partenaires.tests.fabriques import creer_partenaire

pytestmark = pytest.mark.django_db

ADRESSE = "/api/v1/partenaires"
ETAT = "/api/v1/etats/partenaires"


def lire(client: Client, **parametres: str) -> Any:
    reponse = client.get(ADRESSE, parametres)
    assert reponse.status_code == 200
    return reponse.json()["niveaux"]


def noms(niveau: Any) -> list[str]:
    return [partenaire["nom"] for partenaire in niveau["partenaires"]]


def test_sans_partenaire_aucun_niveau(client: Client) -> None:
    assert client.get(ADRESSE).json() == {"niveaux": []}


def test_les_niveaux_suivent_l_ordre_fixe_et_les_vides_sont_absents(client: Client) -> None:
    for niveau in ("locaux", "institutions", "officiels"):
        creer_partenaire(niveau=niveau)

    assert [niveau["cle"] for niveau in lire(client)] == ["institutions", "officiels", "locaux"]


def test_dans_un_niveau_l_ordre_choisi_puis_le_nom(client: Client) -> None:
    creer_partenaire(nom="Alpha", ordre=2)
    creer_partenaire(nom="Delta", ordre=1)
    creer_partenaire(nom="Charlie", ordre=1)

    assert noms(lire(client)[0]) == ["Charlie", "Delta", "Alpha"]


def test_forme_exacte(client: Client) -> None:
    image = photo_demo(1)
    creer_partenaire(
        nom="Avec logo",
        ordre=1,
        description_fr="Partenaire associé",
        lien="https://example.org/logo",
        image=image,
    )
    creer_partenaire(nom="Sans logo", ordre=2)

    assert client.get(ADRESSE).json() == {
        "niveaux": [
            {
                "cle": "officiels",
                "partenaires": [
                    {
                        "nom": "Avec logo",
                        "description": "Partenaire associé",
                        "langue": "fr",
                        "lien": "https://example.org/logo",
                        "image": {
                            "adresse": image.adresse,
                            "largeur": image.largeur,
                            "hauteur": image.hauteur,
                            "partage": image.partage,
                            "declinaisons": image.declinaisons,
                        },
                    },
                    {"nom": "Sans logo", "description": "", "langue": "fr", "lien": "", "image": None},
                ],
            }
        ]
    }


@pytest.mark.parametrize(
    ("demandee", "francais", "anglais", "texte", "servie"),
    [
        ("en", "Partenaire associé", "Associate partner", "Associate partner", "en"),
        ("en", "Partenaire associé", "", "Partenaire associé", "fr"),
        ("en", "", "", "", "en"),
        ("fr", "Partenaire associé", "Associate partner", "Partenaire associé", "fr"),
    ],
)
def test_la_description_est_servie_dans_la_langue_demandee(
    client: Client, demandee: str, francais: str, anglais: str, texte: str, servie: str
) -> None:
    creer_partenaire(description_fr=francais, description_en=anglais)

    partenaire = lire(client, langue=demandee)[0]["partenaires"][0]

    assert (partenaire["description"], partenaire["langue"]) == (texte, servie)


def test_langue_inconnue_400(client: Client) -> None:
    assert client.get(ADRESSE, {"langue": "de"}).status_code == 400


def test_requetes_constantes(client: Client) -> None:
    creer_partenaire(niveau="institutions", image=photo_demo(1))
    with CaptureQueriesContext(connection) as un_seul:
        lire(client)

    for numero, niveau in enumerate(("federations", "officiels", "locaux"), start=2):
        creer_partenaire(niveau=niveau, image=photo_demo(numero))
    with CaptureQueriesContext(connection) as quatre:
        assert len(lire(client)) == 4

    assert len(quatre) == len(un_seul)


def test_la_reponse_n_est_pas_mise_en_cache(client: Client) -> None:
    assert "no-store" in client.get(ADRESSE)["Cache-Control"]


def test_etat_lit_la_base(client: Client, django_assert_num_queries: DjangoAssertNumQueries) -> None:
    with django_assert_num_queries(1):
        reponse = client.get(ETAT)

    # Une page sans partenaire reste présente
    assert (reponse.status_code, reponse.content) == (204, b"")
    assert "no-store" in reponse["Cache-Control"]


def test_etat_base_en_panne() -> None:
    def panne(*_: object) -> None:
        raise OperationalError("base indisponible")

    with connection.execute_wrapper(panne):
        reponse = Client(raise_request_exception=False).get(ETAT)

    # Le proxy du site en fait un 503
    assert reponse.status_code == 500


def test_etat_refuse_un_post(client: Client) -> None:
    assert client.post(ETAT).status_code == 405
