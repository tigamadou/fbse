from datetime import timedelta
from typing import Any

import pytest
from django.test import Client

from apps.accueil.tests.fabriques import article, donnees_article
from apps.actualites.models import Article
from apps.actualites.services import enregistrer_article, retirer

pytestmark = pytest.mark.django_db

HEURE = timedelta(hours=1)


def lire(client: Client, requete: str = "") -> Any:
    reponse = client.get(f"/api/v1/accueil{requete}")
    assert reponse.status_code == 200
    return reponse.json()


def titres(articles: list[dict[str, Any]]) -> list[str]:
    return [a["titre"] for a in articles]


def test_sans_aucun_contenu_tout_est_vide(client: Client) -> None:
    accueil = lire(client)

    assert accueil["carrousel"] == [] == accueil["actualites"]


def test_le_carrousel_prend_les_cinq_vedettes_les_plus_recentes(client: Client) -> None:
    for rang in range(1, 7):
        article(f"V{rang}", vedette=True, il_y_a=rang * HEURE)

    accueil = lire(client)

    assert titres(accueil["carrousel"]) == ["V1", "V2", "V3", "V4", "V5"]
    assert titres(accueil["actualites"]) == ["V6"]


def test_une_nouvelle_vedette_fait_sortir_la_plus_ancienne(client: Client) -> None:
    for rang in range(1, 6):
        article(f"V{rang}", vedette=True, il_y_a=rang * HEURE)
    assert titres(lire(client)["carrousel"]) == ["V1", "V2", "V3", "V4", "V5"]

    article("Nouvelle", vedette=True, il_y_a=timedelta(minutes=1))

    assert titres(lire(client)["carrousel"]) == ["Nouvelle", "V1", "V2", "V3", "V4"]


def test_cocher_en_vedette_un_article_publie_le_fait_entrer_dans_le_carrousel(client: Client) -> None:
    for rang in range(1, 6):
        article(f"V{rang}", vedette=True, il_y_a=(rang + 1) * HEURE)
    coche = article("Cochée", il_y_a=HEURE)
    avant = lire(client)
    assert titres(avant["carrousel"]) == ["V1", "V2", "V3", "V4", "V5"]
    assert titres(avant["actualites"]) == ["Cochée"]

    enregistrer_article(donnees_article("Cochée", vedette=True), coche)

    apres = lire(client)
    assert titres(apres["carrousel"]) == ["Cochée", "V1", "V2", "V3", "V4"]
    assert titres(apres["actualites"]) == ["V5"]
    # Ni la date de publication ni l'adresse ne bougent
    carte, entree = avant["actualites"][0], apres["carrousel"][0]
    assert (entree["publie_le"], entree["slug"]) == (carte["publie_le"], carte["slug"])
    # La plus ancienne sort du carrousel sans perdre sa case
    assert Article.objects.get(titre_fr="V5").vedette is True


def test_une_seule_vedette(client: Client) -> None:
    article("Seule", vedette=True, il_y_a=HEURE)

    assert titres(lire(client)["carrousel"]) == ["Seule"]


def test_les_actualites_ne_repetent_pas_le_carrousel(client: Client) -> None:
    # Vedettes aux heures impaires, les autres aux heures paires
    for rang in range(1, 6):
        article(f"V{rang}", vedette=True, il_y_a=(2 * rang - 1) * HEURE)
    for rang in range(1, 9):
        article(f"A{rang}", il_y_a=2 * rang * HEURE)

    accueil = lire(client)

    assert titres(accueil["actualites"]) == ["A1", "A2", "A3", "A4", "A5", "A6"]
    assert not {a["slug"] for a in accueil["carrousel"]} & {a["slug"] for a in accueil["actualites"]}


def test_sans_vedette_les_actualites_prennent_les_plus_recentes(client: Client) -> None:
    for rang in (3, 1, 2):
        article(f"A{rang}", il_y_a=rang * HEURE)

    accueil = lire(client)

    assert accueil["carrousel"] == []
    assert titres(accueil["actualites"]) == ["A1", "A2", "A3"]


@pytest.mark.parametrize("cas", ["brouillon", "futur", "retire"])
def test_un_article_invisible_n_apparait_nulle_part(client: Client, cas: str) -> None:
    article("Visible", vedette=True, il_y_a=2 * HEURE)
    cache = article("Caché", vedette=True, il_y_a=-HEURE if cas == "futur" else HEURE)
    if cas == "brouillon":
        Article.objects.filter(pk=cache.pk).update(etat=Article.Etat.BROUILLON)
    elif cas == "retire":
        retirer(cache)

    reponse = client.get("/api/v1/accueil")

    assert titres(reponse.json()["carrousel"]) == ["Visible"]
    assert "Caché" not in reponse.content.decode()


def test_l_article_suit_la_langue(client: Client) -> None:
    article("Traduit", il_y_a=HEURE, anglais=True)
    article("Non traduit", il_y_a=2 * HEURE)

    actualites = lire(client, "?langue=en")["actualites"]

    assert [(a["titre"], a["langue"]) for a in actualites] == [("Traduit (en)", "en"), ("Non traduit", "fr")]


def test_une_langue_inconnue_est_refusee(client: Client) -> None:
    assert client.get("/api/v1/accueil?langue=de").status_code == 400


def test_la_route_est_publique_et_en_lecture_seule(client: Client) -> None:
    assert client.get("/api/v1/accueil").status_code == 200
    assert client.post("/api/v1/accueil").status_code == 405
