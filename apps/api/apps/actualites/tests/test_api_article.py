from datetime import datetime, timedelta
from typing import Any

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext
from django.utils import timezone

from apps.actualites.models import Article
from apps.actualites.tests.fabriques import creer_article, creer_image, paragraphe
from apps.images.models import Image
from apps.jeux.tests.fabriques import creer_jeu
from apps.liens.services import creer_lien
from apps.lieux.tests.fabriques import creer_lieu
from apps.tournois.models import Tournoi
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db

LE = datetime(2026, 10, 2, 10, tzinfo=timezone.get_fixed_timezone(60))


def servie(image: Image) -> dict[str, object]:
    return {
        "adresse": image.adresse,
        "largeur": image.largeur,
        "hauteur": image.hauteur,
        "partage": image.partage,
        "declinaisons": image.declinaisons,
    }


def blocs(image: int) -> list[dict[str, object]]:
    return [
        {"type": "paragraphe", "texte": [{"texte": "Le "}, {"texte": "règlement", "gras": True, "lien": "/a"}]},
        {"type": "intertitre", "niveau": 2, "texte": "Titre"},
        {"type": "citation", "texte": [{"texte": "Dit", "italique": True}], "auteur": "DTN"},
        {"type": "liste", "numerotee": False, "elements": [[{"texte": "un"}]]},
        {"type": "tableau", "colonnes": [{"titre": "Rang", "alignement": "droite"}], "lignes": [["1"]]},
        {"type": "image", "image": image, "description": "Salle", "legende": "La salle", "credit": "FBSE"},
    ]


def lire(client: Client, slug: str, requete: str = "") -> Any:
    reponse = client.get(f"/api/v1/actualites/{slug}{requete}")
    assert reponse.status_code == 200
    return reponse.json()


def tournoi(**champs: object) -> Tournoi:
    valeurs: dict[str, object] = {
        "slug": "open",
        "nom_fr": "Open",
        "lieu_fr": "Palais",
        "debut": LE.date(),
        "fin": LE.date(),
    }
    return creer_tournoi(**(valeurs | champs))  # type: ignore[arg-type]


def requetes(client: Client, slug: str) -> int:
    with CaptureQueriesContext(connection) as capture:
        lire(client, slug)
    return len(capture)


def bloc_image(image: Image) -> dict[str, object]:
    return blocs(image.pk)[5]


def test_requetes_constantes_avec_les_articles_lies(client: Client) -> None:
    creer_article(slug="lu")
    creer_article(image=creer_image())
    avec_un_lie = requetes(client, "lu")

    creer_article(image=creer_image())
    creer_article(image=creer_image())

    assert [a["image"] is None for a in lire(client, "lu")["lies"]] == [False] * 3
    assert requetes(client, "lu") == avec_un_lie


def test_requetes_constantes_avec_les_images_du_corps(client: Client) -> None:
    creer_article(slug="une", corps_fr=[bloc_image(creer_image())])
    creer_article(slug="trois", corps_fr=[bloc_image(creer_image()) for _ in range(3)])

    assert len(lire(client, "trois")["corps"]) == 3
    # Chacun a l'autre pour seul article lié : seul le nombre d'images du corps change
    assert requetes(client, "trois") == requetes(client, "une")


def test_article_forme_exacte(client: Client) -> None:
    photo, dans_le_corps = creer_image(), creer_image()
    jeux = [creer_jeu(code="TK8"), creer_jeu(code="SF6")]
    article = creer_article(
        slug="complet",
        titre_fr="Complet",
        chapo_fr="Chapô",
        corps_fr=blocs(dans_le_corps.pk),
        publie_le=LE,
        image=photo,
        description_photo_fr="La sélection",
        legende_fr="Au stage",
        credit="FBSE",
        tournoi=tournoi(jeux=jeux),
    )
    creer_article(slug="lie", titre_fr="Lié", chapo_fr="Chapô", publie_le=LE - timedelta(days=1))
    creer_lien("a", str(article.pk), "sel-tk")

    corps = blocs(dans_le_corps.pk)
    corps[5]["image"] = servie(dans_le_corps)
    assert lire(client, "complet") == {
        "slug": "complet",
        "categorie": "competition",
        "titre": "Complet",
        "chapo": "Chapô",
        "langue": "fr",
        "publie_le": "2026-10-02T10:00:00+01:00",
        "minutes": 1,
        "image": servie(photo),
        "description_photo": "La sélection",
        "legende": "Au stage",
        "credit": "FBSE",
        "signature": "Service communication FBSE",
        "corps": corps,
        "tournoi": {
            "slug": "open",
            "nom": "Open",
            "code": "TK8",
            "debut": "2026-10-02",
            "lieu": "Palais",
            "langue": "fr",
        },
        "lies": [
            {
                "slug": "lie",
                "categorie": "competition",
                "titre": "Lié",
                "chapo": "Chapô",
                "langue": "fr",
                "publie_le": "2026-10-01T10:00:00+01:00",
                "minutes": 1,
                "image": None,
            }
        ],
        "lien": {"prefixe": "a", "code": "sel-tk"},
    }


def test_article_sans_photo_ni_tournoi(client: Client) -> None:
    creer_article(slug="nu", description_photo_fr="d", legende_fr="l", credit="c")

    article = lire(client, "nu")

    assert [article[c] for c in ("image", "tournoi", "description_photo", "legende", "credit", "lies")] == [
        None,
        None,
        "",
        "",
        "",
        [],
    ]


def test_une_image_disparue_est_omise(client: Client) -> None:
    creer_article(slug="trou", corps_fr=[blocs(999_999)[5], paragraphe("Reste.")])

    assert lire(client, "trou")["corps"] == [paragraphe("Reste.")]


def test_article_non_traduit_sert_le_francais(client: Client) -> None:
    creer_article(slug="fr-seul", titre_fr="Titre", titre_en="Title", tournoi=tournoi(nom_en="Open EN", lieu_en="Hall"))

    article = lire(client, "fr-seul", "?langue=en")

    assert (article["langue"], article["titre"]) == ("fr", "Titre")
    # Le tournoi a sa propre traduction
    assert (article["tournoi"]["nom"], article["tournoi"]["lieu"], article["tournoi"]["langue"]) == (
        "Open EN",
        "Hall",
        "en",
    )


def test_article_traduit(client: Client) -> None:
    photo = creer_image()
    creer_article(
        slug="traduit",
        titre_en="Title",
        chapo_en="Standfirst",
        corps_en=[paragraphe("Text.")],
        image=photo,
        description_photo_fr="Salle",
        description_photo_en="Room",
        legende_fr="Légende",
        legende_en="Caption",
        tournoi=tournoi(nom_en="Open EN"),
    )

    article = lire(client, "traduit", "?langue=en")

    assert [article[c] for c in ("langue", "titre", "chapo", "description_photo", "legende")] == [
        "en",
        "Title",
        "Standfirst",
        "Room",
        "Caption",
    ]
    assert article["corps"] == [paragraphe("Text.")]
    assert (article["tournoi"]["nom"], article["tournoi"]["langue"]) == ("Open", "fr")


@pytest.mark.parametrize(
    ("champs", "francais", "anglais"),
    [
        ({"lieu_accueil": True}, "Palais des Sports, Parakou", "Palais des Sports, Parakou"),
        ({"en_ligne": True}, "En ligne", "Online"),
    ],
    ids=["rattache", "en-ligne"],
)
def test_le_lieu_du_tournoi_lie(client: Client, champs: dict[str, Any], francais: str, anglais: str) -> None:
    if "lieu_accueil" in champs:
        champs = {"lieu_accueil": creer_lieu(nom="Palais des Sports", ville="Parakou", publie=False)}
    creer_article(slug="lie-au-lieu", tournoi=tournoi(nom_en="Open EN", lieu_fr="", **champs))

    en_francais = lire(client, "lie-au-lieu")["tournoi"]
    en_anglais = lire(client, "lie-au-lieu", "?langue=en")["tournoi"]

    assert (en_francais["lieu"], en_francais["langue"]) == (francais, "fr")
    assert (en_anglais["lieu"], en_anglais["langue"], en_anglais["nom"]) == (anglais, "en", "Open EN")
    assert set(en_anglais) == {"slug", "nom", "code", "debut", "lieu", "langue"}


def test_un_lieu_rattache_ne_coute_pas_de_requete(client: Client) -> None:
    creer_article(slug="libre", tournoi=tournoi(slug="libre"))
    creer_article(slug="rattache", tournoi=tournoi(slug="rattache", lieu_fr="", lieu_accueil=creer_lieu()))

    assert requetes(client, "rattache") == requetes(client, "libre")


@pytest.mark.parametrize("statut", ["brouillon", "annule"])
def test_tournoi_brouillon_ou_annule_masque(client: Client, statut: str) -> None:
    creer_article(slug="masque", tournoi=tournoi(statut=statut))

    assert lire(client, "masque")["tournoi"] is None


def test_tournoi_sans_jeu(client: Client) -> None:
    creer_article(slug="sans-jeu", tournoi=_sans_jeu())

    assert lire(client, "sans-jeu")["tournoi"]["code"] == ""


def _sans_jeu() -> Tournoi:
    cree = tournoi()
    cree.liaisons.all().delete()
    return cree


def etats_invisibles() -> list[str]:
    creer_article(slug="brouillon", etat="brouillon", publie_le=None)
    creer_article(slug="futur", publie_le=timezone.now() + timedelta(days=1))
    return ["inconnu", "brouillon", "futur"]


def test_404_et_410(client: Client) -> None:
    creer_article(slug="retire", etat=Article.Etat.RETIRE)

    reponses = [client.get(f"/api/v1/actualites/{slug}") for slug in etats_invisibles()]
    retire = client.get("/api/v1/actualites/retire")

    assert [(r.status_code, r.json()) for r in reponses] == [(404, {"detail": "introuvable"})] * 3
    assert (retire.status_code, retire.json()) == (410, {"detail": "supprime"})


@pytest.mark.parametrize(
    ("chemin", "statut"),
    [("", 204), ("/visible", 204), ("/inconnu", 404), ("/brouillon", 404), ("/futur", 404), ("/retire", 410)],
)
def test_etats(client: Client, chemin: str, statut: int) -> None:
    creer_article(slug="visible")
    creer_article(slug="retire", etat=Article.Etat.RETIRE)
    etats_invisibles()

    reponse = client.get(f"/api/v1/etats/actualites{chemin}")

    assert (reponse.status_code, reponse.content) == (statut, b"")


@pytest.mark.parametrize("chemin", ["", "/visible"])
def test_etats_acceptent_text_html(client: Client, chemin: str) -> None:
    creer_article(slug="visible")

    reponse = client.get(f"/api/v1/etats/actualites{chemin}", HTTP_ACCEPT="text/html")

    assert reponse.status_code == 204


ADRESSES = [
    "/api/v1/actualites",
    "/api/v1/actualites/visible",
    "/api/v1/actualites/inconnu",
    "/api/v1/etats/actualites",
    "/api/v1/etats/actualites/visible",
]


@pytest.mark.parametrize("adresse", ADRESSES)
def test_pas_de_cache(client: Client, adresse: str) -> None:
    creer_article(slug="visible")

    assert "no-store" in client.get(adresse)["Cache-Control"]


@pytest.mark.parametrize("adresse", ADRESSES)
def test_lecture_anonyme_seulement(adresse: str) -> None:
    client = Client(enforce_csrf_checks=True)

    assert client.post(adresse).status_code == 405
