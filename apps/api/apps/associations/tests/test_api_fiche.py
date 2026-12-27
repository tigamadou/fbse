"""La fiche d'une association et son état (spec 3c, § 7). Aucun joueur n'y apparaît, seulement des nombres."""

from datetime import date
from typing import Any

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.associations.tests.fabriques import creer_association
from apps.images.serializers import ImageSerializer
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.tests.fabriques import creer_joueur
from apps.selections.tests.fabriques import creer_image
from apps.teams.tests.fabriques import creer_passage, creer_team

pytestmark = pytest.mark.django_db


def lire(client: Client, slug: str, langue: str = "fr") -> Any:
    reponse = client.get(f"/api/v1/associations/{slug}?langue={langue}")
    assert reponse.status_code == 200
    return reponse.json()


def test_la_fiche_entiere(client: Client) -> None:
    logo, logo_team = creer_image(), creer_image()
    jeu = creer_jeu(slug="tekken-8", nom="Tekken 8", code="TK8")
    club = creer_association(
        slug="cec",
        nom="Cotonou Esports Club",
        sigle="CEC",
        image=logo,
        presentation_fr="Bonjour",
        presentation_en="Hello",
        telephone="+229 01 00 00 00 02",
        courriel="contact@cec.example",
        site="https://cec.example",
    )
    creer_team([jeu], nom="Zèbres", slug="zebres", tag="ZEB", ville="Porto-Novo", association=club)
    creer_team(nom="Aigles", slug="aigles", tag="AIG", association=club, logo=logo_team)

    assert lire(client, "cec", "en") == {
        "slug": "cec",
        "nom": "Cotonou Esports Club",
        "sigle": "CEC",
        "logo": ImageSerializer(logo).data,
        "ville": "Cotonou",
        "departement": {"cle": "littoral", "nom": "Littoral"},
        "presentation": "Hello",
        "langue": "en",
        "telephone": "+229 01 00 00 00 02",
        "courriel": "contact@cec.example",
        "site": "https://cec.example",
        "teams": [
            {
                "slug": "aigles",
                "nom": "Aigles",
                "tag": "AIG",
                "logo": ImageSerializer(logo_team).data,
                "ville": "Cotonou",
                "membres": 0,
                "jeux": [],
            },
            {
                "slug": "zebres",
                "nom": "Zèbres",
                "tag": "ZEB",
                "logo": None,
                "ville": "Porto-Novo",
                "membres": 0,
                "jeux": [{"slug": "tekken-8", "nom": "Tekken 8", "code": "TK8"}],
            },
        ],
    }


def test_la_fiche_nue_sans_anglais(client: Client) -> None:
    creer_association(slug="nue", nom="Nue", sigle="N", presentation_fr="Bonjour")

    fiche = lire(client, "nue", "en")

    assert (fiche["presentation"], fiche["langue"], fiche["logo"], fiche["teams"]) == ("Bonjour", "fr", None, [])
    assert (fiche["telephone"], fiche["courriel"], fiche["site"]) == ("", "", "")


@pytest.mark.parametrize("slug", ["cachee", "inconnue"])
def test_non_publiee_ou_inconnue_est_introuvable(client: Client, slug: str) -> None:
    creer_association(slug="cachee", publiee=False)

    reponse = client.get(f"/api/v1/associations/{slug}")

    assert (reponse.status_code, reponse.json()) == (404, {"detail": "introuvable"})
    assert "no-store" in reponse["Cache-Control"]
    etat = client.get(f"/api/v1/etats/associations/{slug}")
    assert (etat.status_code, etat.content) == (404, b"")


def test_la_team_d_une_association_non_publiee_ne_cite_plus_de_club(client: Client) -> None:
    creer_team(slug="titans", association=creer_association(publiee=False))

    assert client.get("/api/v1/teams/titans").json()["club"] is None


def test_l_etat_et_les_methodes(client: Client) -> None:
    creer_association(slug="ici")

    reponse = client.get("/api/v1/etats/associations/ici")

    assert (reponse.status_code, reponse.content) == (204, b"")
    assert "no-store" in reponse["Cache-Control"]
    for adresse in ("associations/ici", "etats/associations/ici"):
        assert client.post(f"/api/v1/{adresse}").status_code == 405
    assert client.get("/api/v1/associations/ici?langue=de").status_code == 400


def test_les_membres_non_affichables_sont_comptes_sans_etre_nommes(client: Client) -> None:
    club = creer_association(slug="club")
    team = creer_team(association=club)
    for joueur in (
        creer_joueur(pseudo="MineurSecret", slug="mineur-secret", mineur=True),
        creer_joueur(pseudo="MasqueSecret", slug="masque-secret", masque=True),
        creer_joueur(pseudo="VisibleSecret", slug="visible-secret"),
    ):
        creer_passage(team, joueur, entree=date(2025, 1, 1))

    reponse = client.get("/api/v1/associations/club")

    assert reponse.json()["teams"][0]["membres"] == 3
    assert "secret" not in reponse.content.decode().lower()


def test_le_nombre_de_requetes_ne_depend_pas_du_nombre_de_teams(client: Client) -> None:
    club = creer_association(slug="club")
    logo = creer_image()
    jeu = creer_jeu()

    def ajouter() -> None:
        creer_passage(creer_team([jeu], association=club, logo=logo))

    def requetes() -> int:
        with CaptureQueriesContext(connection) as faites:
            lire(client, "club")
        return len(faites)

    ajouter()
    avec_un = requetes()
    for _ in range(4):
        ajouter()

    assert requetes() == avec_un
