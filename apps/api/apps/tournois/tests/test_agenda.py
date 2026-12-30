"""Le fichier d'agenda d'un tournoi (RFC 5545) et sa route."""

from collections.abc import Callable
from datetime import UTC, date, datetime, time
from typing import Any

import pytest
from django.test import Client

from apps.communautes.tests.fabriques import creer_communaute
from apps.inscriptions.tests.fabriques import creer_epreuve, creer_inscription
from apps.joueurs.tests.fabriques import creer_joueur
from apps.lieux.tests.fabriques import creer_lieu
from apps.tournois.agenda import echapper, fichier_agenda, plier
from apps.tournois.models import Tournoi
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db

HORODATAGE = datetime(2026, 10, 6, 12, 30, 5, tzinfo=UTC)
Regler = Callable[[], None]


@pytest.fixture(autouse=True)
def reglages(settings: Any, monkeypatch: pytest.MonkeyPatch) -> None:
    settings.SITE_URL = "https://exemple.test"
    monkeypatch.setattr("django.utils.timezone.now", lambda: HORODATAGE)


def tournoi(**champs: Any) -> Tournoi:
    champs.setdefault("slug", "coupe")
    champs.setdefault("debut", date(2026, 10, 20))
    champs.setdefault("fin", champs["debut"])
    return creer_tournoi(**champs)


def lignes(cible: Tournoi, langue: Any = "fr") -> list[str]:
    return fichier_agenda(cible, langue, horodatage=HORODATAGE).decode().split("\r\n")


def valeur(cible: Tournoi, propriete: str, langue: Any = "fr") -> str:
    return next(ligne for ligne in lignes(cible, langue) if ligne.startswith((f"{propriete}:", f"{propriete};")))


def entier(cible: Tournoi, debut: str, fin: str) -> bytes:
    attendu = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//FBSE//Tournois//FR",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        f"UID:tournoi-{cible.pk}@fbse.bj",
        "DTSTAMP:20261006T123005Z",
        debut,
        fin,
        "SUMMARY:Coupe fictive",
        "LOCATION:Salle fictive\\, Cotonou",
        "URL:https://exemple.test/tournois/coupe",
        "END:VEVENT",
        "END:VCALENDAR",
    ]
    return "".join(f"{ligne}\r\n" for ligne in attendu).encode()


@pytest.mark.parametrize(
    ("heure", "debut", "fin"),
    [
        (time(10, 0), "DTSTART:20261020T090000Z", "DTEND:20261021T230000Z"),
        (None, "DTSTART;VALUE=DATE:20261020", "DTEND;VALUE=DATE:20261022"),
    ],
)
def test_fichier_entier(heure: time | None, debut: str, fin: str) -> None:
    lieu = creer_lieu(nom="Salle fictive", ville="Cotonou", adresse="Rue fictive")
    cible = tournoi(nom_fr="Coupe fictive", heure=heure, fin=date(2026, 10, 21), lieu_accueil=lieu)

    assert fichier_agenda(cible, "fr", horodatage=HORODATAGE) == entier(cible, debut, fin)


def test_heures_en_temps_universel_a_cheval_sur_deux_annees() -> None:
    cible = tournoi(heure=time(10, 0), debut=date(2026, 12, 31), fin=date(2027, 1, 2))

    assert valeur(cible, "DTSTART") == "DTSTART:20261231T090000Z"
    assert valeur(cible, "DTEND") == "DTEND:20270102T230000Z"


def test_debut_apres_minuit() -> None:
    cible = tournoi(heure=time(0, 30), debut=date(2027, 1, 1))

    assert valeur(cible, "DTSTART") == "DTSTART:20261231T233000Z"


def test_journee_entiere_d_un_jour() -> None:
    cible = tournoi(debut=date(2026, 12, 31))

    dates = [ligne for ligne in lignes(cible) if ligne.startswith("DT") and ";VALUE=DATE" in ligne]

    assert dates == ["DTSTART;VALUE=DATE:20261231", "DTEND;VALUE=DATE:20270101"]
    assert not any("T" in ligne.split(":", 1)[1] for ligne in dates)


def test_echapper() -> None:
    assert echapper("a\\b;c,d\r\ne:f\x00") == "a\\\\b\\;c\\,d\\ne:f"
    assert echapper("a\rb\nc\td\x7f\x1b") == "a\\nb\\nc\td"


def test_aucune_ligne_injectee() -> None:
    cible = tournoi(nom_fr="Coupe\r\nATTENDEE:x", lieu_fr="Salle;\nSUMMARY:y")

    assert valeur(cible, "SUMMARY") == "SUMMARY:Coupe\\nATTENDEE:x"
    assert valeur(cible, "LOCATION") == "LOCATION:Salle\\;\\nSUMMARY:y"
    assert len(lignes(cible)) == 16


def test_plier_a_75_octets() -> None:
    assert plier("a" * 75) == "a" * 75
    assert plier("a" * 76) == "a" * 75 + "\r\n a"
    # L'espace de suite compte dans les 75
    assert plier("a" * 150) == "a" * 75 + "\r\n " + "a" * 74 + "\r\n a"


@pytest.mark.parametrize("motif", ["é", "—", "a—é🎮"])
def test_plier_sans_couper_un_caractere(motif: str) -> None:
    origine = "SUMMARY:" + (motif * 120)[:120]

    morceaux = plier(origine).encode().split(b"\r\n")

    assert len(morceaux) > 1
    assert all(len(morceau) <= 75 for morceau in morceaux)
    decodes = [morceau.decode() for morceau in morceaux]
    assert all(suite.startswith(" ") for suite in decodes[1:])
    assert decodes[0] + "".join(suite[1:] for suite in decodes[1:]) == origine


def test_le_fichier_est_plie() -> None:
    cible = tournoi(nom_fr="é" * 120)

    contenu = fichier_agenda(cible, "fr", horodatage=HORODATAGE)

    assert all(len(ligne) <= 75 for ligne in contenu.split(b"\r\n"))
    assert b"SUMMARY:" + "é".encode() * 33 + b"\r\n " in contenu


def test_identifiant_stable(settings: Any) -> None:
    cible = tournoi(nom_en="Cup", lieu_en="Hall")
    attendu = f"UID:tournoi-{cible.pk}@fbse.bj"
    assert valeur(cible, "UID") == valeur(cible, "UID", "en") == attendu

    settings.SITE_URL = "https://autre.test"
    cible.nom_fr, cible.slug = "Renommé", "renomme"
    cible.save()

    assert valeur(cible, "UID") == attendu
    assert valeur(tournoi(slug="second"), "UID") != attendu


def test_langue() -> None:
    traduit = tournoi(nom_fr="Coupe", nom_en="Cup", en_ligne=True)
    seul = tournoi(slug="seul", nom_fr="Ligue", en_ligne=True)

    assert valeur(traduit, "LOCATION") == "LOCATION:En ligne"
    assert valeur(traduit, "URL") == "URL:https://exemple.test/tournois/coupe"
    assert valeur(traduit, "SUMMARY", "en") == "SUMMARY:Cup"
    assert valeur(traduit, "LOCATION", "en") == "LOCATION:Online"
    assert valeur(traduit, "URL", "en") == "URL:https://exemple.test/en/tournois/coupe"
    # Sans anglais : les textes en français, la page demandée reste l'anglaise
    assert valeur(seul, "SUMMARY", "en") == "SUMMARY:Ligue"
    assert valeur(seul, "LOCATION", "en") == "LOCATION:En ligne"
    assert valeur(seul, "URL", "en") == "URL:https://exemple.test/en/tournois/seul"


def reponse(client: Client, slug: str = "coupe", accept: str | None = None, **parametres: Any) -> Any:
    entetes = {} if accept is None else {"accept": accept}
    return client.get(f"/api/v1/tournois/{slug}/agenda.ics", parametres, headers=entetes)


@pytest.mark.parametrize("accept", [None, "*/*", "text/calendar", "application/json", "text/html"])
def test_route_quel_que_soit_accept(client: Client, accept: str | None) -> None:
    cible = tournoi()

    servie = reponse(client, accept=accept)

    assert servie.status_code == 200
    assert servie.content == fichier_agenda(cible, "fr", horodatage=HORODATAGE)
    assert servie.headers["Content-Type"] == "text/calendar; charset=utf-8"
    assert servie.headers["Content-Disposition"] == 'attachment; filename="coupe.ics"'
    assert "no-store" in servie.headers["Cache-Control"]


@pytest.mark.parametrize("format", ["json", "ics", "\x00"])
def test_parametre_format_ignore(client: Client, format: str) -> None:
    tournoi()

    assert reponse(client, format=format).content == reponse(client).content


def test_route_en_anglais(client: Client) -> None:
    cible = tournoi(nom_en="Cup", lieu_en="Hall")

    assert reponse(client, langue="en").content == fichier_agenda(cible, "en", horodatage=HORODATAGE)
    assert reponse(client, langue="de").status_code == 400


@pytest.mark.parametrize("statut", ["a-venir", "inscriptions-ouvertes", "en-cours"])
def test_tournois_annonces(client: Client, statut: str) -> None:
    tournoi(statut=statut)

    assert reponse(client).status_code == 200


@pytest.mark.parametrize("statut", ["brouillon", "termine", "annule", None])
def test_introuvable(client: Client, statut: str | None) -> None:
    if statut is not None:
        tournoi(statut=statut)

    servie = reponse(client)

    assert (servie.status_code, servie.json()) == (404, {"detail": "introuvable"})
    assert "no-store" in servie.headers["Cache-Control"]


def test_route_en_une_seule_requete(client: Client, django_assert_num_queries: Any) -> None:
    tournoi(lieu_accueil=creer_lieu(nom="Salle fictive", ville="Cotonou"))

    with django_assert_num_queries(1):
        servie = reponse(client)

    assert "LOCATION:Salle fictive\\, Cotonou" in servie.content.decode()


def test_post_refuse(client: Client) -> None:
    tournoi()

    assert client.post("/api/v1/tournois/coupe/agenda.ics").status_code == 405


def test_rien_de_non_publie_ni_de_participant(client: Client) -> None:
    lieu = creer_lieu(nom="Salle discrète", ville="Ouidah", adresse="Rue Secrète", publie=False)
    communaute = creer_communaute(nom="Club Secret", slug="slug-secret", publiee=False)
    epreuve = creer_epreuve(slug="coupe", lieu_accueil=lieu, lieu_fr="", communaute=communaute, officiel=False)
    creer_inscription(epreuve, joueur=creer_joueur(pseudo="PseudoMajeur", slug="pseudo-majeur"))
    creer_inscription(epreuve, joueur=creer_joueur(pseudo="PseudoMineur", mineur=True))

    texte = reponse(client).content.decode()

    assert "LOCATION:Salle discrète\\, Ouidah" in texte
    for interdit in ("Rue Secrète", "Club Secret", "slug-secret", "Pseudo"):
        assert interdit not in texte
