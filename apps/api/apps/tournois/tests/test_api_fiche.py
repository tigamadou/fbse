"""La page d'un tournoi (spec 4a, § 9 et § 17)."""

from collections.abc import Callable
from datetime import UTC, date, datetime, time
from typing import Any
from zoneinfo import ZoneInfo

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.communautes.tests.fabriques import creer_communaute
from apps.inscriptions.tests.fabriques import creer_epreuve, creer_inscription
from apps.jeux.tests.fabriques import creer_jeu
from apps.jeux.tests.test_lecture_coherente import lire_pendant
from apps.joueurs.serializers import image_servie
from apps.joueurs.tests.fabriques import creer_joueur
from apps.lieux.tests.fabriques import creer_lieu
from apps.selections.tests.fabriques import creer_image
from apps.textes.tests.fabriques import creer_document
from apps.tournois.models import FUSEAU_DU_BENIN, Tournoi
from apps.tournois.services import (
    DonneesEpreuve,
    DonneesEtape,
    DonneesTournoi,
    changer_statut,
    enregistrer_tournoi,
)
from apps.tournois.tests.fabriques import creer_etape, creer_tournoi

pytestmark = pytest.mark.django_db

Fixer = Callable[[str], None]


@pytest.fixture(autouse=True)
def maintenant(monkeypatch: pytest.MonkeyPatch) -> Fixer:
    """Aujourd'hui est fixé ; l'appel le change."""

    def fixer(instant: str) -> None:
        moment = datetime.fromisoformat(instant).astimezone(UTC)
        monkeypatch.setattr("django.utils.timezone.now", lambda: moment)

    fixer("2026-10-06T12:00Z")
    return fixer


def tournoi(**champs: Any) -> Tournoi:
    champs.setdefault("debut", date(2026, 10, 20))
    champs.setdefault("fin", champs["debut"])
    return creer_tournoi(**champs)


def lire(client: Client, slug: str, **parametres: Any) -> Any:
    reponse = client.get(f"/api/v1/tournois/{slug}", parametres)
    assert reponse.status_code == 200, reponse.content
    return reponse.json()


def corps(client: Client, slug: str, langue: str = "fr") -> str:
    reponse = client.get(f"/api/v1/tournois/{slug}", {"langue": langue})
    assert reponse.status_code == 200
    return reponse.content.decode()


def complet(**champs: Any) -> DonneesTournoi:
    """Un tournoi dont chaque texte a son anglais."""
    valeurs: dict[str, Any] = {
        "nom_fr": "Coupe fictive",
        "nom_en": "Fictional Cup",
        "slug": "coupe",
        "debut": date(2026, 10, 20),
        "fin": date(2026, 10, 21),
        "lieu_fr": "Salle fictive",
        "lieu_en": "Fictional hall",
        "departement": "littoral",
        "presentation_fr": "Présentation.",
        "presentation_en": "Presentation.",
        "etapes": [
            DonneesEtape(
                titre_fr="Accueil",
                titre_en="Welcome",
                phrase_fr="Pointage.",
                phrase_en="Check-in.",
                horaire_fr="9 h",
                horaire_en="9 am",
            )
        ],
        "points_reglement": [{"fr": "Premier point", "en": "First point"}],
    }
    if "epreuves" not in champs:
        valeurs["epreuves"] = [DonneesEpreuve(jeu=creer_jeu())]
    return DonneesTournoi(**(valeurs | champs))


def test_fiche_complete(client: Client) -> None:
    premier = creer_jeu(slug="jeu-a", nom="Jeu A", code="JA")
    second = creer_jeu(slug="jeu-b", nom="Jeu B", code="JB")
    lieu = creer_lieu(
        slug="salle", nom="Salle fictive", ville="Cotonou", adresse="Rue fictive", latitude=6.36, longitude=2.43
    )
    communaute = creer_communaute(slug="club", nom="Communauté fictive")
    reglement = creer_document(publie=True, titre_fr="Règlement fictif", langue_fichier="en")
    image = creer_image()
    cree = enregistrer_tournoi(
        complet(
            epreuves=[
                DonneesEpreuve(jeu=premier, places=32),
                DonneesEpreuve(jeu=second, participants="teams", titulaires=5, remplacants=1),
            ],
            heure=time(10, 0),
            lieu_accueil=lieu,
            lieu_fr="",
            lieu_en="",
            departement="",
            communaute=communaute,
            officiel=False,
            homologue=True,
            categorie="feminin",
            ouverture_inscriptions=date(2026, 10, 7),
            cloture_inscriptions=datetime(2026, 10, 19, 23, 59, tzinfo=ZoneInfo(FUSEAU_DU_BENIN)),
            age_minimum=16,
            participation=2000,
            accueil_fr="Dès 9 h.",
            accueil_en="From 9 am.",
            materiel_fr="Manette.",
            materiel_en="Gamepad.",
            spectateurs_fr="Entrée libre.",
            spectateurs_en="Free entry.",
            etapes=[
                DonneesEtape(titre_fr="Accueil", phrase_fr="Pointage.", horaire_fr="9 h"),
                DonneesEtape(titre_fr="Finale", phrase_fr="En scène."),
            ],
            points_reglement=[{"fr": "Premier point", "en": ""}, {"fr": "Second point", "en": ""}],
            nom_en="",
            presentation_en="",
            reglement=reglement,
            image=image,
            code="otk3",
        )
    )
    changer_statut(cree, "a-venir")

    assert lire(client, "coupe") == {
        "slug": "coupe",
        "nom": "Coupe fictive",
        "langue": "fr",
        "debut": "2026-10-20",
        "fin": "2026-10-21",
        "statut": "a-venir",
        "label": "homologue",
        "categorie": "feminin",
        "en_ligne": False,
        "lieu": "Salle fictive, Cotonou",
        "departement": {"cle": "littoral", "nom": "Littoral"},
        "inscrits": 0,
        "ouverture": "2026-10-07",
        "heure": "10:00",
        "jeux": [
            {
                "slug": "jeu-a",
                "nom": "Jeu A",
                "code": "JA",
                "participants": "joueurs",
                "titulaires": None,
                "places": 32,
                "inscrits": 0,
            },
            {
                "slug": "jeu-b",
                "nom": "Jeu B",
                "code": "JB",
                "participants": "teams",
                "titulaires": 5,
                "places": None,
                "inscrits": 0,
            },
        ],
        "image": image_servie(image),
        "organisateur": {"slug": "club", "nom": "Communauté fictive"},
        "lieu_accueil": {
            "slug": "salle",
            "nom": "Salle fictive",
            "ville": "Cotonou",
            "adresse": "Rue fictive",
            "latitude": 6.36,
            "longitude": 2.43,
        },
        "presentation": "Présentation.",
        "deroule": [
            {"titre": "Accueil", "phrase": "Pointage.", "horaire": "9 h"},
            {"titre": "Finale", "phrase": "En scène.", "horaire": ""},
        ],
        "reglement": {
            "points": ["Premier point", "Second point"],
            "document": {
                "format": "PDF",
                "taille": reglement.taille,
                "langue_fichier": "en",
                "adresse": reglement.adresse,
            },
        },
        "accueil": "Dès 9 h.",
        "materiel": "Manette.",
        "spectateurs": "Entrée libre.",
        "age_minimum": 16,
        "participation": 2000,
        "cloture": "2026-10-19T23:59:00+01:00",
        "annulation": "",
        "lien": {"prefixe": "t", "code": "otk3"},
    }


def test_fiche_nue(client: Client) -> None:
    jeu = creer_jeu(slug="jeu-a", nom="Jeu A", code="JA")
    tournoi(slug="nue", nom_fr="Nue", jeux=[jeu], en_ligne=True)

    assert lire(client, "nue") == {
        "slug": "nue",
        "nom": "Nue",
        "langue": "fr",
        "debut": "2026-10-20",
        "fin": "2026-10-20",
        "statut": "a-venir",
        "label": "officiel",
        "categorie": "open",
        "en_ligne": True,
        "lieu": "En ligne",
        "departement": None,
        "inscrits": 0,
        "ouverture": None,
        "heure": None,
        "jeux": [
            {
                "slug": "jeu-a",
                "nom": "Jeu A",
                "code": "JA",
                "participants": "joueurs",
                "titulaires": None,
                "places": None,
                "inscrits": 0,
            }
        ],
        "image": None,
        "organisateur": None,
        "lieu_accueil": None,
        "presentation": "",
        "deroule": [],
        "reglement": {"points": [], "document": None},
        "accueil": "",
        "materiel": "",
        "spectateurs": "",
        "age_minimum": 13,
        "participation": 0,
        "cloture": None,
        "annulation": "",
        "lien": {"prefixe": "t", "code": ""},
    }


@pytest.mark.parametrize("slug", ["inconnu", "brouillon", "x" * 300])
def test_brouillon_et_inconnu(client: Client, slug: str) -> None:
    tournoi(slug="brouillon", statut=Tournoi.Statut.BROUILLON)

    reponse = client.get(f"/api/v1/tournois/{slug}")

    assert (reponse.status_code, reponse.json()) == (404, {"detail": "introuvable"})
    assert "no-store" in reponse.headers["Cache-Control"]


@pytest.mark.parametrize(
    ("statut", "servi"),
    [
        ("a-venir", "a-venir"),
        ("inscriptions-ouvertes", "a-venir"),
        ("en-cours", "en-cours"),
        ("termine", "termine"),
    ],
)
def test_statuts(client: Client, statut: str, servi: str) -> None:
    tournoi(slug="t", statut=statut)

    assert lire(client, "t")["statut"] == servi
    assert "inscriptions-ouvertes" not in corps(client, "t")


def test_annule(client: Client) -> None:
    tournoi(slug="t", statut=Tournoi.Statut.ANNULE, annulation_fr="Salle indisponible.")

    reponse = lire(client, "t")

    assert (reponse["statut"], reponse["annulation"]) == ("annule", "Salle indisponible.")


def test_lien_court(client: Client) -> None:
    cree = enregistrer_tournoi(complet(code="otk3"))

    assert client.get("/api/v1/liens/t/otk3").status_code == 404
    changer_statut(cree, "a-venir")
    assert client.get("/api/v1/liens/t/otk3").status_code == 200
    assert lire(client, "coupe")["lien"] == {"prefixe": "t", "code": "otk3"}


@pytest.mark.parametrize("langue", ["fr", "en"])
def test_lieu_non_publie(client: Client, langue: str) -> None:
    lieu = creer_lieu(
        slug="slug-secret",
        nom="Salle discrète",
        ville="Ouidah",
        adresse="Rue Secrète",
        latitude=6.123456,
        longitude=2.654321,
        publie=False,
    )
    tournoi(slug="t", lieu_accueil=lieu)

    reponse, texte = lire(client, "t", langue=langue), corps(client, "t", langue)

    assert (reponse["lieu_accueil"], reponse["lieu"]) == (None, "Salle discrète, Ouidah")
    for interdit in ("slug-secret", "Rue Secrète", "6.123456", "2.654321", "latitude"):
        assert interdit not in texte


def test_lieu_publie_sans_position(client: Client) -> None:
    tournoi(slug="t", lieu_accueil=creer_lieu())

    lieu = lire(client, "t")["lieu_accueil"]

    assert (lieu["latitude"], lieu["longitude"]) == (None, None)


def test_communaute_non_publiee(client: Client) -> None:
    communaute = creer_communaute(slug="slug-secret", nom="Club Secret", sigle="ZZQ", publiee=False)
    tournoi(slug="t", communaute=communaute, officiel=False)

    texte = corps(client, "t")

    assert lire(client, "t")["organisateur"] == {"slug": "", "nom": ""}
    for interdit in ("slug-secret", "Club Secret", "ZZQ"):
        assert interdit not in texte


def test_reglement_non_publie(client: Client) -> None:
    document = creer_document(publie=True)
    cle = document.cle_publique
    document.publie = False
    document.save(update_fields=["publie"])
    tournoi(slug="t", reglement=document, points_reglement=[{"fr": "Un point", "en": ""}])

    reponse = lire(client, "t")

    assert reponse["reglement"] == {"points": ["Un point"], "document": None}
    assert cle
    assert cle not in corps(client, "t")


def textes(reponse: Any) -> tuple[Any, ...]:
    etape = reponse["deroule"][0]
    return (
        reponse["langue"],
        reponse["nom"],
        reponse["lieu"],
        reponse["presentation"],
        (etape["titre"], etape["phrase"], etape["horaire"]),
        reponse["reglement"]["points"],
    )


FRANCAIS = ("fr", "Coupe fictive", "Salle fictive", "Présentation.", ("Accueil", "Pointage.", "9 h"), ["Premier point"])


def test_langue_anglaise(client: Client) -> None:
    changer_statut(enregistrer_tournoi(complet()), "a-venir")

    assert textes(lire(client, "coupe", langue="en")) == (
        "en",
        "Fictional Cup",
        "Fictional hall",
        "Presentation.",
        ("Welcome", "Check-in.", "9 am"),
        ["First point"],
    )
    assert textes(lire(client, "coupe")) == FRANCAIS


def test_un_texte_sans_anglais_sert_tout_en_francais(client: Client) -> None:
    """Étapes et points traduits compris : jamais de page à moitié traduite."""
    changer_statut(enregistrer_tournoi(complet(presentation_en="")), "a-venir")

    assert textes(lire(client, "coupe", langue="en")) == FRANCAIS


def test_langue_inconnue(client: Client) -> None:
    tournoi(slug="t")

    assert client.get("/api/v1/tournois/t", {"langue": "de"}).status_code == 400


def test_nombres(client: Client) -> None:
    premiere = creer_epreuve(slug="t", debut=date(2026, 10, 20), fin=date(2026, 10, 20))
    seconde = premiere.tournoi.liaisons.create(jeu=creer_jeu(), ordre=2)
    creer_inscription(premiere)
    creer_inscription(premiere, etat="retiree")
    creer_inscription(seconde, etat="presente")
    creer_inscription(seconde, joueur=creer_joueur(mineur=True, pseudo="PetitSecret"))

    reponse = lire(client, "t")

    assert [jeu["inscrits"] for jeu in reponse["jeux"]] == [1, 2]
    assert reponse["inscrits"] == 3
    assert "PetitSecret" not in corps(client, "t")


@pytest.mark.parametrize(
    ("instant", "ouverture", "servie"),
    [
        ("2026-10-06T12:00Z", "2026-10-07", "2026-10-07"),
        ("2026-10-06T12:00Z", "2026-10-06", None),
        ("2026-10-06T12:00Z", "2026-10-05", None),
        # Il est déjà le 7 au Bénin
        ("2026-10-06T23:30Z", "2026-10-07", None),
    ],
)
def test_ouverture_a_venir_seulement(
    client: Client, maintenant: Fixer, instant: str, ouverture: str, servie: str | None
) -> None:
    maintenant(instant)
    tournoi(slug="t", ouverture_inscriptions=date.fromisoformat(ouverture))

    assert lire(client, "t")["ouverture"] == servie


def test_requetes_constantes(client: Client) -> None:
    def peuple(slug: str, epreuves: int, etapes: int) -> None:
        cree = tournoi(
            slug=slug,
            jeux=[creer_jeu() for _ in range(epreuves)],
            lieu_accueil=creer_lieu(),
            communaute=creer_communaute(),
            officiel=False,
            reglement=creer_document(publie=True),
            image=creer_image(),
        )
        for _ in range(etapes):
            creer_etape(cree)

    def requetes(slug: str) -> int:
        with CaptureQueriesContext(connection) as capture:
            lire(client, slug)
        return len(capture)

    peuple("petit", 1, 0)
    peuple("grand", 3, 6)

    assert requetes("petit") == requetes("grand")


def test_methodes_et_cache(client: Client) -> None:
    tournoi(slug="t")

    assert client.post("/api/v1/tournois/t").status_code == 405
    assert "no-store" in client.get("/api/v1/tournois/t").headers["Cache-Control"]


@pytest.mark.django_db(transaction=True)
def test_instantane(client: Client) -> None:
    cree = tournoi(slug="t")

    def ajouter() -> None:
        creer_etape(cree)

    reponse = lire_pendant(client, "tournois/t", "tournois_etapeduderoule", ajouter)

    assert reponse["deroule"] == []
    assert cree.etapes.count() == 1


def etat(client: Client, slug: str) -> int:
    reponse = client.get(f"/api/v1/etats/tournois/{slug}")
    assert reponse.content == b""
    assert "no-store" in reponse.headers["Cache-Control"]
    return reponse.status_code


@pytest.mark.parametrize(
    ("statut", "code"),
    [
        ("a-venir", 204),
        ("inscriptions-ouvertes", 204),
        ("en-cours", 204),
        ("termine", 204),
        ("annule", 204),
        ("brouillon", 404),
        (None, 404),
    ],
)
def test_etat(client: Client, statut: str | None, code: int) -> None:
    if statut is not None:
        tournoi(slug="t", statut=statut)

    assert etat(client, "t") == code
    assert client.post("/api/v1/etats/tournois/t").status_code == 405
