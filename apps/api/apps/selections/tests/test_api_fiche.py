from typing import Any

import pytest
from django.test import Client
from django.utils import timezone

from apps.joueurs.models import Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.selections.tests.donnees import ETAPE_EN, ETAPE_FR, image_json, selection_complete
from apps.selections.tests.fabriques import creer_ligne, creer_selection
from apps.teams.tests.donnees import CAS, creer_retenu

pytestmark = pytest.mark.django_db

ADRESSE = "/api/v1/selections/tekken-8-open"


def test_fiche_forme_exacte(client: Client) -> None:
    donnees = selection_complete()
    concernees = [{"slug": "tekken-8-open", "jeu": "Tekken 8", "categorie": "open"}]
    stage: dict[str, Any] = {
        "nom": "Stage",
        "lieu": "Cotonou",
        "langue": "fr",
        "debut": donnees.jour.isoformat(),
        "precision": "jour",
        "type": "preparation",
        "selections": concernees,
    }
    mondial = stage | {
        "nom": "Mondial",
        "lieu": "",
        "debut": f"{donnees.mois:%Y-%m}",
        "precision": "mois",
        "type": "competition",
    }

    reponse = client.get(ADRESSE)

    assert reponse.status_code == 200
    assert reponse.json() == {
        "slug": "tekken-8-open",
        "jeu": {"nom": "Tekken 8", "code": "TK8"},
        "categorie": "open",
        "saison": "2026–2027",
        "joueurs": 1,
        "image": image_json(donnees.equipe),
        "prochaine": mondial,
        "effectif": [
            {
                "pseudo": "Kpakpato",
                "nom": "Rodrigue Ahouansou",
                "statut": "titulaire",
                "capitaine": True,
                "selections": 4,
                "rang": 1,
                "image": image_json(donnees.portrait),
                "joueur": donnees.selection.effectif.get().joueur.slug,
            }
        ],
        "staff": [{"nom": "Prénom Nom", "role": "Sélectionneur", "langue": "fr"}],
        "echeances": [stage, mondial],
        "palmares": [
            {
                "rang": 2,
                "competition": "Afrique",
                "langue": "fr",
                "mois": "2026-03",
                "jeu": "Tekken 8",
                "categorie": "open",
                "joueur": "Kpakpato",
            }
        ],
        "methode": {"accroche": "Sur classement.", "etapes": [ETAPE_FR], "langue": "fr"},
        "lien": {"prefixe": "s", "code": "tk8"},
    }


def test_fiche_en_anglais_et_repli_par_contenu(client: Client) -> None:
    selection_complete()

    fiche = client.get(f"{ADRESSE}?langue=en").json()

    assert fiche["methode"] == {"accroche": "By ranking.", "etapes": [ETAPE_EN], "langue": "en"}
    assert fiche["staff"] == [{"nom": "Prénom Nom", "role": "Head coach", "langue": "en"}]
    assert (fiche["palmares"][0]["competition"], fiche["palmares"][0]["langue"]) == ("Africa", "en")
    # Le lieu n'est pas traduit : toute l'échéance reste en français
    stage, mondial = fiche["echeances"]
    assert (stage["nom"], stage["lieu"], stage["langue"]) == ("Stage", "Cotonou", "fr")
    assert (mondial["nom"], mondial["langue"]) == ("Worlds", "en")


def test_fiche_sans_rien(client: Client) -> None:
    creer_selection(slug="vide")

    fiche = client.get("/api/v1/selections/vide").json()

    assert (fiche["methode"], fiche["image"], fiche["prochaine"]) == (None, None, None)
    assert (fiche["effectif"], fiche["staff"], fiche["echeances"], fiche["palmares"]) == ([], [], [], [])
    assert fiche["lien"] == {"prefixe": "s", "code": ""}


@pytest.mark.parametrize("adresse", ["/api/v1/selections", ADRESSE])
def test_langue_inconnue_400(client: Client, adresse: str) -> None:
    selection_complete()

    assert client.get(f"{adresse}?langue=de").status_code == 400


def cachees() -> None:
    creer_selection(slug="brouillon", etat="brouillon", publiee_le=None)
    creer_selection(slug="retiree", etat="retiree", publiee_le=timezone.now())


def test_404_et_410(client: Client) -> None:
    cachees()

    for slug, statut, detail in [
        ("brouillon", 404, "introuvable"),
        ("retiree", 410, "supprime"),
        ("inconnue", 404, "introuvable"),
    ]:
        reponse = client.get(f"/api/v1/selections/{slug}")
        assert (reponse.status_code, reponse.json()) == (statut, {"detail": detail})


@pytest.mark.parametrize(
    ("chemin", "statut"),
    [
        ("selections", 204),
        ("selections/tekken-8-open", 204),
        ("selections/brouillon", 404),
        ("selections/retiree", 410),
        ("selections/inconnue", 404),
    ],
)
def test_etats(client: Client, chemin: str, statut: int) -> None:
    selection_complete()
    cachees()

    reponse = client.get(f"/api/v1/etats/{chemin}")

    assert (reponse.status_code, reponse.content) == (statut, b"")


CHEMINS = ["selections", "selections/tekken-8-open", "etats/selections", "etats/selections/tekken-8-open"]


@pytest.mark.parametrize("chemin", CHEMINS)
def test_pas_de_cache(client: Client, chemin: str) -> None:
    selection_complete()

    assert "no-store" in client.get(f"/api/v1/{chemin}")["Cache-Control"]


@pytest.mark.parametrize("chemin", CHEMINS)
def test_post_405(client: Client, chemin: str) -> None:
    assert client.post(f"/api/v1/{chemin}").status_code == 405


@pytest.mark.parametrize("cas", CAS)
def test_aucun_lien_des_qu_un_joueur_est_retenu(client: Client, cas: str) -> None:
    selection = creer_selection(slug="une")
    creer_ligne(selection, creer_joueur(slug="profil-affichable"))
    creer_ligne(selection, creer_retenu(cas, slug="profil-retenu"))

    reponse = client.get("/api/v1/selections/une")

    assert [ligne["joueur"] for ligne in reponse.json()["effectif"]] == [None, None]
    # Aucune adresse de profil, à quelque place que ce soit dans la réponse
    assert b"profil-" not in reponse.content


def noms(client: Client) -> list[str | None]:
    return [ligne["nom"] for ligne in client.get("/api/v1/selections/une").json()["effectif"]]


def test_une_ligne_sans_nom_n_en_donne_pas(client: Client) -> None:
    selection = creer_selection(slug="une")
    creer_ligne(selection, creer_joueur(prenom="Arnaud", nom="Kpadonou"))
    creer_ligne(selection, creer_joueur())

    assert noms(client) == ["Arnaud Kpadonou", None]


@pytest.mark.parametrize("cas", CAS)
def test_aucun_nom_des_qu_un_joueur_est_retenu(client: Client, cas: str) -> None:
    selection = creer_selection(slug="une")
    creer_ligne(selection, creer_joueur(prenom="Prenomvoisin", nom="Nomvoisin"))
    creer_ligne(selection, creer_retenu(cas))

    reponse = client.get("/api/v1/selections/une")

    assert [ligne["nom"] for ligne in reponse.json()["effectif"]] == [None, None]
    assert b"voisin" not in reponse.content


def test_les_noms_reviennent_quand_le_joueur_redevient_affichable(client: Client) -> None:
    selection = creer_selection(slug="une")
    creer_ligne(selection, creer_joueur(prenom="Arnaud", nom="Kpadonou"))
    masque = creer_ligne(selection, creer_joueur(prenom="Gildas", nom="Vodounon", masque=True)).joueur

    assert noms(client) == [None, None]

    Joueur.objects.filter(pk=masque.pk).update(masque=False)

    assert noms(client) == ["Arnaud Kpadonou", "Gildas Vodounon"]
