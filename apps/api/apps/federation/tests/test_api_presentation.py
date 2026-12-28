from datetime import date
from typing import Any

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.chiffres.tests.fabriques import creer_chiffre
from apps.federation.tests.fabriques import creer_date_cle, creer_ligue
from apps.joueurs.tests.fabriques import creer_joueur
from apps.lieux.tests.fabriques import creer_lieu
from apps.teams.tests.fabriques import creer_team
from apps.tournois.models import Tournoi
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db

ADRESSE = "/api/v1/federation"


def lire(client: Client, requete: str = "") -> Any:
    reponse = client.get(f"{ADRESSE}{requete}")
    assert reponse.status_code == 200
    return reponse.json()


def test_une_federation_vide_repond_avec_des_listes_vides(client: Client) -> None:
    assert lire(client) == {"dates": [], "chiffres": [], "ligues": []}


def test_les_dates_cles_sont_servies_au_mois_dans_l_ordre_du_temps(client: Client) -> None:
    creer_date_cle(mois=date(2025, 3, 1), titre_fr="Première AG", texte_fr="Élection du bureau.")
    creer_date_cle(mois=date(2024, 5, 1), titre_fr="Fondation", texte_fr="Assemblée constitutive.")

    assert lire(client)["dates"] == [
        {"mois": "2024-05", "titre": "Fondation", "texte": "Assemblée constitutive.", "langue": "fr"},
        {"mois": "2025-03", "titre": "Première AG", "texte": "Élection du bureau.", "langue": "fr"},
    ]


def test_en_anglais_une_date_a_moitie_traduite_reste_en_francais(client: Client) -> None:
    creer_date_cle(mois=date(2024, 5, 1), titre_fr="Fondation", texte_fr="Texte", titre_en="Founding")
    creer_date_cle(mois=date(2025, 3, 1), titre_fr="Agrément", texte_fr="Texte", titre_en="Approval", texte_en="Text")

    assert lire(client, "?langue=en")["dates"] == [
        {"mois": "2024-05", "titre": "Fondation", "texte": "Texte", "langue": "fr"},
        {"mois": "2025-03", "titre": "Approval", "texte": "Text", "langue": "en"},
    ]


def test_les_chiffres_suivent_l_ordre_de_la_spec_sans_les_matchs(client: Client) -> None:
    creer_chiffre(cle="matchs", valeur=4)
    for _ in range(3):
        creer_tournoi(statut=Tournoi.Statut.TERMINE)
    for _ in range(5):
        creer_lieu()
    creer_lieu(publie=False)
    creer_team()
    creer_team()
    creer_joueur()
    creer_ligue(etat="active")
    creer_ligue(etat="en-creation")

    assert lire(client)["chiffres"] == [
        {"cle": "joueurs", "valeur": 1},
        {"cle": "teams", "valeur": 2},
        {"cle": "tournois", "valeur": 3},
        {"cle": "departements", "valeur": 2},
        {"cle": "lieux", "valeur": 5},
    ]


def test_un_chiffre_nul_ou_absent_est_masque(client: Client) -> None:
    creer_chiffre(cle="joueurs", valeur=0)

    assert lire(client)["chiffres"] == []


def test_les_tournois_saisis_sont_ignores(client: Client) -> None:
    creer_chiffre(cle="tournois", valeur=142)

    assert lire(client)["chiffres"] == []


def test_les_joueurs_et_les_teams_saisis_sont_ignores(client: Client) -> None:
    creer_chiffre(cle="joueurs", valeur=4812)
    creer_chiffre(cle="teams", valeur=386)

    assert lire(client)["chiffres"] == []


def test_les_joueurs_affichables_et_toutes_les_teams_sont_comptes(client: Client) -> None:
    creer_chiffre(cle="joueurs", valeur=4812)
    creer_joueur()
    creer_joueur(mineur=True)
    creer_joueur(masque=True)
    creer_team()
    creer_team()

    assert lire(client)["chiffres"] == [{"cle": "joueurs", "valeur": 1}, {"cle": "teams", "valeur": 2}]


def test_les_ligues_sont_servies_par_nom_de_departement(client: Client) -> None:
    creer_ligue(departement="zou", etat="en-creation")
    creer_ligue(departement="oueme", etat="active", responsable="Prénom Nom", role="president")

    assert lire(client)["ligues"] == [
        {"departement": "Ouémé", "etat": "active", "responsable": "Prénom Nom", "role": "president"},
        {"departement": "Zou", "etat": "en-creation", "responsable": "", "role": ""},
    ]


def test_langue_inconnue(client: Client) -> None:
    assert client.get(f"{ADRESSE}?langue=de").status_code == 400


@pytest.mark.parametrize("requete", ["", "?langue=de"])
def test_pas_de_cache(client: Client, requete: str) -> None:
    assert "no-store" in client.get(f"{ADRESSE}{requete}")["Cache-Control"]


def requetes(client: Client) -> int:
    with CaptureQueriesContext(connection) as capture:
        lire(client)
    return len(capture)


def test_le_nombre_de_requetes_ne_depend_pas_du_volume(client: Client) -> None:
    def remplir() -> None:
        creer_date_cle()
        creer_ligue()
        creer_joueur()
        creer_team()

    remplir()
    avec_un = requetes(client)

    for _ in range(4):
        remplir()

    assert requetes(client) == avec_un <= 10


def test_la_route_est_en_lecture_seule(client: Client) -> None:
    assert client.post(ADRESSE).status_code == 405
