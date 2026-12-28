from datetime import date
from typing import Any

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.images.serializers import ImageSerializer
from apps.inscriptions.tests.donnees import disputer
from apps.jeux.services import desactiver
from apps.jeux.tests.fabriques import creer_jeu
from apps.jeux.tests.test_lecture_coherente import lire_pendant
from apps.joueurs.models import JeuDuJoueur, Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.liens.services import creer_lien
from apps.selections.models import Selection
from apps.selections.tests.fabriques import creer_image, creer_ligne, creer_selection
from apps.teams.models import Passage, Team
from apps.teams.tests.fabriques import creer_passage, creer_team

pytestmark = pytest.mark.django_db

INTROUVABLE = {"detail": "introuvable"}


def lire(client: Client, slug: str) -> Any:
    reponse = client.get(f"/api/v1/joueurs/{slug}")
    assert reponse.status_code == 200
    return reponse.json()


def jouer(joueur: Joueur, *slugs: str) -> None:
    for ordre, slug in enumerate(slugs):
        JeuDuJoueur.objects.create(joueur=joueur, jeu=creer_jeu(slug=slug, nom=slug, code=slug[:8]), ordre=ordre)


def passer(team: Team, joueur: Joueur, entree: date, sortie: date | None = None, **champs: object) -> Passage:
    return creer_passage(team, joueur, entree=entree, sortie=sortie, **champs)


def test_la_fiche_complete(client: Client) -> None:
    image = creer_image()
    gamertags = [{"plateforme": "Steam", "identifiant": "sena"}, {"plateforme": "PSN", "identifiant": "Sena_1"}]
    joueur = creer_joueur(
        pseudo="Sèna",
        prenom="Prisca",
        nom="Adjovi",
        slug="sena",
        image=image,
        departement="oueme",
        gamertags=gamertags,
        depuis=date(2024, 3, 17),
    )
    jouer(joueur, "tekken-8", "efootball")
    desactiver(joueur.jeux.get(ordre=0).jeu)
    team = creer_team(nom="Cotonou Titans", slug="cotonou-titans", tag="CTN")
    tekken = joueur.jeux.get(ordre=0).jeu
    passer(team, joueur, date(2025, 2, 1), role="joueur", jeu=tekken, capitaine=True)
    coupe: dict[str, Any] = {"slug": "coupe", "nom_fr": "Coupe", "debut": date(2025, 3, 1), "fin": date(2025, 3, 2)}
    disputer(joueur, team, jeux=[tekken], **coupe)
    creer_lien("j", str(joueur.pk), "sena")

    cite = {"slug": "tekken-8", "nom": "tekken-8", "code": "tekken-8"}
    citee = {"slug": "cotonou-titans", "nom": "Cotonou Titans", "tag": "CTN"}
    assert lire(client, "sena") == {
        "slug": "sena",
        "pseudo": "Sèna",
        "nom": "Prisca Adjovi",
        "image": ImageSerializer(image).data,
        "departement": {"cle": "oueme", "nom": "Ouémé"},
        "jeux": [cite, {"slug": "efootball", "nom": "efootball", "code": "efootbal"}],
        "depuis": "2024-03",
        "teams": [citee],
        "gamertags": gamertags,
        "passages": [
            {"role": "joueur", "capitaine": True, "jeu": cite, "entree": "2025-02", "sortie": None, "team": citee}
        ],
        "lien": {"prefixe": "j", "code": "sena"},
        "tournois": {
            "nombre": 1,
            "derniers": [
                {
                    "slug": "coupe",
                    "nom": "Coupe",
                    "langue": "fr",
                    "debut": "2025-03-01",
                    "fin": "2025-03-02",
                    "statut": "termine",
                    "jeux": [cite],
                    "team": citee,
                }
            ],
        },
    }


def test_la_fiche_nue(client: Client) -> None:
    creer_joueur(pseudo="Nado", slug="nado", depuis=date(2025, 1, 1))

    assert lire(client, "nado") == {
        "slug": "nado",
        "pseudo": "Nado",
        "nom": None,
        "image": None,
        "departement": None,
        "jeux": [],
        "depuis": "2025-01",
        "teams": [],
        "gamertags": [],
        "passages": [],
        "lien": {"prefixe": "j", "code": ""},
        "tournois": {"nombre": 0, "derniers": []},
    }


def test_le_lien_le_plus_recent_est_montre(client: Client) -> None:
    joueur = creer_joueur(slug="nado")
    creer_lien("j", str(joueur.pk), "nado")
    creer_lien("j", str(joueur.pk), "nado-2")

    assert lire(client, "nado")["lien"] == {"prefixe": "j", "code": "nado-2"}


def test_les_passages_actuels_d_abord_puis_les_plus_recents(client: Client) -> None:
    joueur = creer_joueur(slug="nado")
    a, b = creer_team(slug="a"), creer_team(slug="b")
    passer(a, joueur, date(2020, 1, 1), date(2021, 1, 1))
    passer(b, joueur, date(2021, 1, 1), date(2023, 1, 1))
    passer(b, joueur, date(2022, 1, 1), date(2023, 1, 1), role="entraineur")
    passer(a, joueur, date(2023, 1, 1))
    passer(b, joueur, date(2024, 1, 1))

    fiche = lire(client, "nado")

    periodes = [(p["team"]["slug"], p["entree"], p["sortie"]) for p in fiche["passages"]]
    assert periodes == [
        ("b", "2024-01", None),
        ("a", "2023-01", None),
        ("b", "2022-01", "2023-01"),
        ("b", "2021-01", "2023-01"),
        ("a", "2020-01", "2021-01"),
    ]
    assert [team["slug"] for team in fiche["teams"]] == ["b", "a"]


def test_un_depart_puis_un_retour_cite_la_team_une_fois(client: Client) -> None:
    joueur = creer_joueur(slug="nado")
    team = creer_team(slug="a")
    passer(team, joueur, date(2023, 1, 1), date(2024, 1, 1))
    passer(team, joueur, date(2024, 1, 1))
    passer(team, joueur, date(2024, 6, 1), role="entraineur")

    fiche = lire(client, "nado")

    assert len(fiche["passages"]) == 3
    assert [team["slug"] for team in fiche["teams"]] == ["a"]


def test_une_team_quittee_n_est_plus_citee(client: Client) -> None:
    joueur = creer_joueur(slug="nado")
    passer(creer_team(), joueur, date(2023, 1, 1), date(2024, 1, 1))

    assert lire(client, "nado")["teams"] == []


def test_a_entree_egale_les_teams_suivent_le_nom_puis_l_adresse(client: Client) -> None:
    joueur = creer_joueur(slug="nado")
    for nom, slug in [("zou", "z"), ("Élan", "e2"), ("elan", "e1")]:
        passer(creer_team(nom=nom, slug=slug), joueur, date(2024, 1, 1))

    assert [team["slug"] for team in lire(client, "nado")["teams"]] == ["e1", "e2", "z"]


def retenu(cas: str) -> None:
    tous: dict[str, dict[str, object]] = {"mineur": {"mineur": True}, "masque": {"masque": True}}
    champs = tous.get(cas, {})
    joueur = creer_joueur(slug="retenu", **champs)
    if cas == "jeunes":
        creer_ligne(creer_selection(categorie=Selection.Categorie.JEUNES, etat=Selection.Etat.BROUILLON), joueur)


@pytest.mark.parametrize("cas", ["mineur", "masque", "jeunes"])
def test_un_joueur_retenu_repond_comme_un_inconnu(client: Client, cas: str) -> None:
    retenu(cas)

    for adresse in ("retenu", "inconnu"):
        reponse = client.get(f"/api/v1/joueurs/{adresse}")
        assert (reponse.status_code, reponse.json()) == (404, INTROUVABLE)
        assert client.get(f"/api/v1/etats/joueurs/{adresse}").status_code == 404


def test_l_etat_d_un_joueur_affichable(client: Client) -> None:
    creer_joueur(slug="nado")

    reponse = client.get("/api/v1/etats/joueurs/nado")

    assert (reponse.status_code, reponse.content) == (204, b"")


def test_l_etat_des_joueurs_meme_sans_joueur(client: Client) -> None:
    reponse = client.get("/api/v1/etats/joueurs")

    assert (reponse.status_code, reponse.content) == (204, b"")


@pytest.mark.parametrize("adresse", ["joueurs/nado", "etats/joueurs", "etats/joueurs/nado"])
def test_lecture_seule_et_jamais_mise_en_cache(client: Client, adresse: str) -> None:
    creer_joueur(slug="nado")

    assert client.post(f"/api/v1/{adresse}").status_code == 405
    assert "no-store" in client.get(f"/api/v1/{adresse}")["Cache-Control"]


def requetes(client: Client, slug: str) -> int:
    with CaptureQueriesContext(connection) as capture:
        lire(client, slug)
    return len(capture)


def test_le_nombre_de_requetes_ne_depend_pas_du_volume(client: Client) -> None:
    mesures = []
    for nombre in (1, 12):
        gamertags = [{"plateforme": "PSN", "identifiant": str(rang)} for rang in range(nombre)]
        noms = {"prenom": "Hermann", "nom": "Zannou"}
        joueur = creer_joueur(slug=f"avec-{nombre}", image=creer_image(), gamertags=gamertags, **noms)
        for rang in range(nombre):
            jeu = creer_jeu()
            JeuDuJoueur.objects.create(joueur=joueur, jeu=jeu, ordre=rang)
            passer(creer_team(), joueur, date(2024, 1, 1), role="joueur", jeu=jeu)
            team = creer_team()
            disputer(joueur, team, jeux=[jeu, creer_jeu()])
            disputer(joueur)
        mesures.append(requetes(client, joueur.slug))

    assert mesures[0] == mesures[1]


def test_les_tournois_joues_suivent_la_langue(client: Client) -> None:
    joueur = creer_joueur(slug="nado")
    disputer(
        joueur,
        slug="traduit",
        nom_fr="Coupe",
        nom_en="Cup",
        lieu_en="Cotonou",
        debut=date(2025, 5, 1),
        fin=date(2025, 5, 1),
    )
    disputer(joueur, slug="francais", nom_fr="Tournoi", statut="en-cours", debut=date(2025, 4, 1), fin=date(2025, 4, 1))

    def lus(requete: str) -> list[tuple[str, str, str]]:
        derniers = lire(client, f"nado{requete}")["tournois"]["derniers"]
        return [(t["nom"], t["langue"], t["statut"]) for t in derniers]

    assert lus("") == lus("?langue=fr") == [("Coupe", "fr", "termine"), ("Tournoi", "fr", "en-cours")]
    assert lus("?langue=en") == [("Cup", "en", "termine"), ("Tournoi", "fr", "en-cours")]
    sans = {adresse: lire(client, adresse) for adresse in ("nado", "nado?langue=en")}
    for fiche in sans.values():
        del fiche["tournois"]
    assert sans["nado"] == sans["nado?langue=en"]


@pytest.mark.parametrize("slug", ["nado", "inconnu"])
def test_une_langue_inconnue_est_refusee(client: Client, slug: str) -> None:
    creer_joueur(slug="nado")

    assert client.get(f"/api/v1/joueurs/{slug}?langue=de").status_code == 400


@pytest.mark.django_db(transaction=True)
def test_une_inscription_ajoutee_pendant_la_lecture_reste_hors_de_la_fiche(client: Client) -> None:
    joueur = creer_joueur(slug="nado")

    def ajouter() -> None:
        disputer(joueur)

    fiche = lire_pendant(client, "joueurs/nado", "inscriptions_inscription", ajouter)

    assert fiche["tournois"] == {"nombre": 0, "derniers": []}
    assert lire(client, "nado")["tournois"]["nombre"] == 1
