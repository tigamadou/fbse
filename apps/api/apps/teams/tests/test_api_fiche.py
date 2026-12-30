from datetime import date
from typing import Any

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.associations.tests.fabriques import creer_association
from apps.images.serializers import ImageSerializer
from apps.inscriptions.tests.donnees import disputer
from apps.jeux.tests.fabriques import creer_jeu
from apps.jeux.tests.test_lecture_coherente import lire_pendant
from apps.joueurs.tests.fabriques import creer_joueur
from apps.liens.services import creer_lien
from apps.selections.tests.fabriques import creer_image
from apps.teams.tests.donnees import CAS, creer_retenu, passer
from apps.teams.tests.fabriques import creer_team

pytestmark = pytest.mark.django_db


def lire(client: Client, slug: str) -> Any:
    reponse = client.get(f"/api/v1/teams/{slug}")
    assert reponse.status_code == 200
    return reponse.json()


def pseudos(effectif: list[dict[str, Any]]) -> list[str]:
    return [membre["joueur"]["pseudo"] for membre in effectif]


def test_la_fiche_complete(client: Client) -> None:
    jeu = creer_jeu(slug="tekken-8", nom="Tekken 8", code="TK8")
    logo, photo = creer_image(), creer_image()
    club = creer_association(slug="cec", sigle="CEC", nom="Cotonou Esports Club")
    team = creer_team(
        [jeu],
        nom="Cotonou Titans",
        slug="cotonou-titans",
        tag="CTN",
        ville="Cotonou",
        departement="littoral",
        creation=date(2023, 5, 1),
        association=club,
        logo=logo,
    )
    joueur = creer_joueur(pseudo="Sèna", slug="sena", image=photo, prenom="Prisca", nom="Adjovi")
    passer(team, joueur, date(2024, 1, 1), role="joueur", jeu=jeu, capitaine=True)
    creer_lien("e", str(team.pk), "ctn")
    coupe: dict[str, Any] = {"slug": "coupe", "nom_fr": "Coupe", "debut": date(2025, 3, 1), "fin": date(2025, 3, 2)}
    # Ses membres suffisent à la montrer
    disputer(joueur, team, jeux=[jeu], montrable=False, **coupe)

    cite = {"slug": "sena", "pseudo": "Sèna", "nom": "Prisca Adjovi", "image": ImageSerializer(photo).data}
    tekken = {"slug": "tekken-8", "nom": "Tekken 8", "code": "TK8"}
    tenu = {"role": "joueur", "capitaine": True, "jeu": tekken}
    assert lire(client, "cotonou-titans") == {
        "slug": "cotonou-titans",
        "nom": "Cotonou Titans",
        "tag": "CTN",
        "logo": ImageSerializer(logo).data,
        "ville": "Cotonou",
        "departement": {"cle": "littoral", "nom": "Littoral"},
        "jeux": [tekken],
        "creation": "2023-05",
        "club": {"slug": "cec", "nom": "Cotonou Esports Club", "sigle": "CEC"},
        "membres": 1,
        "non_affiches": 0,
        "effectif": [{"joueur": cite, "roles": [tenu], "depuis": "2024-01"}],
        "passages": [tenu | {"entree": "2024-01", "sortie": None, "joueur": cite}],
        "absents_historique": 0,
        "lien": {"prefixe": "e", "code": "ctn"},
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
                    "jeux": [tekken],
                }
            ],
        },
    }


def test_une_team_sans_passage(client: Client) -> None:
    creer_team(slug="vide")

    fiche = lire(client, "vide")

    assert (fiche["logo"], fiche["creation"], fiche["club"], fiche["jeux"]) == (None, None, None, [])
    assert (fiche["effectif"], fiche["passages"]) == ([], [])
    assert (fiche["membres"], fiche["non_affiches"], fiche["absents_historique"]) == (0, 0, 0)
    assert fiche["lien"] == {"prefixe": "e", "code": ""}
    assert fiche["tournois"] == {"nombre": 0, "derniers": []}


def test_l_ordre_de_l_effectif_et_les_roles(client: Client) -> None:
    jeu = creer_jeu()
    team = creer_team([jeu], slug="t")
    a, b, c, d = (creer_joueur(pseudo=pseudo, slug=pseudo.lower()) for pseudo in "ABCD")
    passer(team, a, date(2024, 1, 1))
    passer(team, b, date(2024, 5, 1), role="joueur", jeu=jeu)
    passer(team, c, date(2025, 1, 1), role="entraineur")
    passer(team, c, date(2024, 3, 1), role="joueur", jeu=jeu)
    passer(team, d, date(2024, 2, 1), role="entraineur")

    fiche = lire(client, "t")

    assert pseudos(fiche["effectif"]) == ["C", "B", "A", "D"]
    assert fiche["membres"] == 4
    c_servi = fiche["effectif"][0]
    assert c_servi["depuis"] == "2024-03"
    assert [(tenu["role"], tenu["jeu"] is None) for tenu in c_servi["roles"]] == [
        ("joueur", False),
        ("entraineur", True),
    ]


def test_a_arrivee_egale_l_effectif_suit_le_pseudo_puis_l_adresse(client: Client) -> None:
    team = creer_team(slug="t")
    for pseudo, slug in [("zed", "z"), ("Émile", "e2"), ("emile", "e1")]:
        passer(team, creer_joueur(pseudo=pseudo, slug=slug), date(2024, 1, 1))

    assert [membre["joueur"]["slug"] for membre in lire(client, "t")["effectif"]] == ["e1", "e2", "z"]


def test_un_depart_puis_un_retour(client: Client) -> None:
    team = creer_team(slug="t")
    joueur = creer_joueur(slug="nado")
    passer(team, joueur, date(2022, 1, 1), date(2023, 1, 1))
    passer(team, joueur, date(2024, 1, 1))

    fiche = lire(client, "t")

    assert fiche["membres"] == 1
    assert [membre["depuis"] for membre in fiche["effectif"]] == ["2024-01"]
    assert [ligne["joueur"]["nom"] for ligne in [*fiche["effectif"], *fiche["passages"]]] == [None] * 3
    assert [(p["entree"], p["sortie"]) for p in fiche["passages"]] == [("2024-01", None), ("2022-01", "2023-01")]


def test_les_retenus_sont_seulement_comptes(client: Client) -> None:
    team = creer_team(slug="t")
    for rang in range(6):
        passer(team, creer_joueur(), date(2024, rang + 1, 1))
    for cas in ("mineur", "masque"):
        passer(team, creer_retenu(cas, pseudo=cas, slug=cas), date(2024, 1, 1))

    fiche = lire(client, "t")

    assert (fiche["membres"], fiche["non_affiches"], fiche["absents_historique"]) == (8, 2, 2)
    assert len(fiche["effectif"]) == len(fiche["passages"]) == 6
    assert not {"mineur", "masque"} & set(pseudos(fiche["effectif"]) + pseudos(fiche["passages"]))


def test_un_retenu_parti_compte_une_personne_dans_l_historique(client: Client) -> None:
    team = creer_team(slug="t")
    joueur = creer_retenu("masque")
    passer(team, joueur, date(2020, 1, 1), date(2021, 1, 1))
    passer(team, joueur, date(2022, 1, 1), date(2023, 1, 1))

    fiche = lire(client, "t")

    assert (fiche["membres"], fiche["non_affiches"], fiche["absents_historique"]) == (0, 0, 1)
    assert (fiche["effectif"], fiche["passages"]) == ([], [])


def test_une_team_aux_seuls_retenus_se_reduit_a_ses_nombres(client: Client) -> None:
    team = creer_team(slug="t")
    for cas in CAS:
        passer(team, creer_retenu(cas), date(2024, 1, 1))

    fiche = lire(client, "t")

    assert (fiche["effectif"], fiche["passages"]) == ([], [])
    assert (fiche["membres"], fiche["non_affiches"], fiche["absents_historique"]) == (4, 4, 4)


def test_une_team_inconnue(client: Client) -> None:
    reponse = client.get("/api/v1/teams/inconnue")

    assert (reponse.status_code, reponse.json()) == (404, {"detail": "introuvable"})
    assert client.get("/api/v1/etats/teams/inconnue").status_code == 404


def test_les_etats(client: Client) -> None:
    vide = client.get("/api/v1/etats/teams")
    creer_team(slug="t")
    presente = client.get("/api/v1/etats/teams/t")

    assert (vide.status_code, vide.content) == (204, b"")
    assert (presente.status_code, presente.content) == (204, b"")


@pytest.mark.parametrize("adresse", ["teams/t", "etats/teams", "etats/teams/t"])
def test_lecture_seule_et_jamais_mise_en_cache(client: Client, adresse: str) -> None:
    creer_team(slug="t")

    assert client.post(f"/api/v1/{adresse}").status_code == 405
    assert "no-store" in client.get(f"/api/v1/{adresse}")["Cache-Control"]


def requetes(client: Client, slug: str) -> int:
    with CaptureQueriesContext(connection) as capture:
        lire(client, slug)
    return len(capture)


def test_le_nombre_de_requetes_ne_depend_pas_du_volume(client: Client) -> None:
    mesures = []
    for nombre in (1, 12):
        jeux = [creer_jeu() for _ in range(nombre)]
        team = creer_team(jeux, slug=f"avec-{nombre}", logo=creer_image())
        for jeu in jeux:
            nomme = creer_joueur(image=creer_image(), prenom="Hermann", nom="Zannou")
            passer(team, nomme, date(2024, 1, 1), role="joueur", jeu=jeu)
            passer(team, creer_joueur(mineur=True), date(2024, 1, 1))
            disputer(nomme, team, jeux=[jeu, creer_jeu()])
        mesures.append(requetes(client, team.slug))

    assert mesures[0] == mesures[1]


def test_une_association_non_publiee_n_est_pas_citee(client: Client) -> None:
    club = creer_association(slug="cec", sigle="CEC", nom="Cotonou Esports Club", publiee=False)
    creer_team(slug="cotonou-titans", association=club)

    reponse = client.get("/api/v1/teams/cotonou-titans")

    assert reponse.json()["club"] is None
    assert "Cotonou Esports Club" not in reponse.content.decode()

    club.publiee = True
    club.save()

    assert lire(client, "cotonou-titans")["club"] == {"slug": "cec", "nom": "Cotonou Esports Club", "sigle": "CEC"}


@pytest.mark.parametrize("cas", CAS)
def test_les_tournois_d_une_team_ne_nomment_pas_les_alignes(client: Client, cas: str) -> None:
    team = creer_team(slug="titans")
    retenu = creer_retenu(cas, pseudo="Cache", slug="cache")
    disputer(retenu, team)

    reponse = client.get("/api/v1/teams/titans")

    [joue] = reponse.json()["tournois"]["derniers"]
    assert "team" not in joue
    assert b"cache" not in reponse.content.lower()


def test_les_tournois_joues_suivent_la_langue(client: Client) -> None:
    disputer(team=creer_team(slug="titans"), nom_fr="Coupe", nom_en="Cup", lieu_en="Cotonou")

    def lus(requete: str) -> list[tuple[str, str]]:
        return [(t["nom"], t["langue"]) for t in lire(client, f"titans{requete}")["tournois"]["derniers"]]

    assert (lus(""), lus("?langue=en")) == ([("Coupe", "fr")], [("Cup", "en")])


@pytest.mark.parametrize("slug", ["titans", "inconnue"])
def test_une_langue_inconnue_est_refusee(client: Client, slug: str) -> None:
    creer_team(slug="titans")

    assert client.get(f"/api/v1/teams/{slug}?langue=de").status_code == 400


@pytest.mark.django_db(transaction=True)
def test_une_inscription_ajoutee_pendant_la_lecture_reste_hors_de_la_fiche(client: Client) -> None:
    team = creer_team(slug="titans")

    def ajouter() -> None:
        disputer(team=team)

    fiche = lire_pendant(client, "teams/titans", "inscriptions_inscription", ajouter)

    assert fiche["tournois"] == {"nombre": 0, "derniers": []}
    assert lire(client, "titans")["tournois"]["nombre"] == 1
