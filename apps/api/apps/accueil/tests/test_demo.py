import pytest
from django.core.management import call_command
from django.test import Client

pytestmark = pytest.mark.django_db


def test_les_donnees_de_demonstration_remplissent_l_accueil(client: Client) -> None:
    call_command("donnees_demo")
    call_command("donnees_demo")

    accueil = client.get("/api/v1/accueil").json()

    assert {section: len(elements) for section, elements in accueil.items()} == {
        "carrousel": 5,
        "actualites": 6,
        "chiffres": 5,
        "tournois": 6,
        "jeux": 6,
        "communautes": 4,
        "associations": 6,
        "partenaires": 14,
    }
    valeurs = {chiffre["cle"]: chiffre["valeur"] for chiffre in accueil["chiffres"]}
    assert (valeurs["joueurs"], valeurs["teams"]) == (35, 13)
    assert not {a["slug"] for a in accueil["carrousel"]} & {a["slug"] for a in accueil["actualites"]}
    assert [jeu["image"] for jeu in accueil["jeux"]] == [None] * 6
    # Ceux de la spec 2a restent en tête
    assert [partenaire["nom"] for partenaire in accueil["partenaires"][:6]] == [
        "Ministère de tutelle (démo)",
        "Comité sportif (démo)",
        "Instance internationale (démo)",
        "Confédération régionale (démo)",
        "Opérateur mobile (démo)",
        "Équipementier (démo)",
    ]
    # Les tournois, communautés et jeux ajoutés pour les pages des jeux ne changent rien ici
    assert [tournoi["slug"] for tournoi in accueil["tournois"]] == [
        "open-national-tekken-8-etape-3",
        "nuit-des-combattants",
        "coupe-du-benin-ea-fc-27",
        "championnat-national-mlbb-saison-1",
        "clash-royale-parakou-cup",
        "efootball-ligue-atlantique",
    ]
    assert [communaute["slug"] for communaute in accueil["communautes"]] == [
        "tekken-cotonou",
        "clash-porto-novo",
        "mlbb-parakou",
        "fc-abomey-gamers",
    ]
    communautes = accueil["communautes"]
    assert [(c["slug"], c["jeu"], c["ville"], c["plateformes"]) for c in communautes] == [
        ("tekken-cotonou", "Tekken 8", "Cotonou", ["WhatsApp", "Discord"]),
        ("clash-porto-novo", "Clash Royale", "Porto-Novo", ["Discord", "WhatsApp"]),
        ("mlbb-parakou", "MLBB", "Parakou", ["Telegram", "TikTok"]),
        ("fc-abomey-gamers", "EA FC 27", "Abomey", ["WhatsApp"]),
    ]
    cles = {"slug", "nom", "sigle", "jeu", "ville", "membres", "plateformes", "image"}
    assert [set(c) for c in communautes] == [cles] * 4
    assert [jeu["slug"] for jeu in accueil["jeux"]] == [
        "tekken-8",
        "street-fighter-6",
        "ea-fc-27",
        "efootball",
        "clash-royale",
        "mlbb",
    ]
