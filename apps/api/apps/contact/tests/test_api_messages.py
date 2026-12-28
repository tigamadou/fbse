import json
import logging
import re
from typing import Any

import pytest
from django.db import DatabaseError, connection
from django.test import Client

from apps.contact.models import Message
from apps.contact.services import ALPHABET_REFERENCE
from apps.contact.tests.fabriques import saisie
from apps.contact.views import CORPS_MAX
from apps.courriel.models import EnvoiCourriel

pytestmark = [pytest.mark.django_db, pytest.mark.usefixtures("compteurs_neufs")]

URL = "/api/v1/contact/messages"
REFERENCE = f"FBSE-\\d{{4}}-[{ALPHABET_REFERENCE}]{{6}}"


def poster(client: Client, corps: object = None, ip: str = "203.0.113.7", **champs: object) -> Any:
    donnees = saisie(**champs) if corps is None else corps
    return client.post(URL, json.dumps(donnees), content_type="application/json", HTTP_X_FORWARDED_FOR=ip)


def test_un_referencement_est_recu(client: Client) -> None:
    assert poster(client, objet="referencement").status_code == 201
    assert Message.objects.get().objet == "referencement"


def test_un_envoi_valide_rend_la_reference_seule(client: Client) -> None:
    reponse = poster(client, site_web="")

    assert reponse.status_code == 201
    assert "no-store" in reponse["Cache-Control"]
    recu = Message.objects.get()
    assert reponse.json() == {"reference": recu.reference}
    assert recu.envois.count() == 2


def test_la_route_accepte_un_visiteur_sans_jeton_csrf() -> None:
    assert poster(Client(enforce_csrf_checks=True)).status_code == 201


def test_la_lecture_est_impossible(client: Client) -> None:
    assert client.get(URL).status_code == 405


def test_une_saisie_refusee_rend_les_codes_par_champ(client: Client) -> None:
    reponse = poster(client, nom="", message="court", courriel="a" * 300)

    assert reponse.status_code == 400
    assert reponse.json() == {"nom": ["obligatoire"], "courriel": ["trop_long"], "message": ["trop_court"]}
    assert not Message.objects.exists()


def test_le_plus_long_corps_valide_est_accepte(client: Client) -> None:
    corps = saisie(objet="presse", message="😀" * 2000, nom="😀" * 120, media="😀" * 120)
    brut = json.dumps(corps)

    assert 25_000 < len(brut) <= CORPS_MAX
    assert poster(client, corps).status_code == 201


def test_un_corps_trop_grand_est_refuse(client: Client) -> None:
    reponse = poster(client, remplissage="a" * CORPS_MAX)

    assert (reponse.status_code, reponse.json()) == (400, {"corps": ["trop_long"]})
    assert not Message.objects.exists()


@pytest.mark.parametrize(
    ("corps", "type_de_contenu"),
    [
        (b"", "application/json"),
        (b'{"objet": ', "application/json"),
        (b"[1, 2]", "application/json"),
        (b"[" * 30_000, "application/json"),
        (b"\xff\xfe\x00{", "application/json"),
        (b'{"nom": "\xe9"}', "application/json"),
        (b"1" * 10_000, "application/json"),
        (b"objet=general", "application/x-www-form-urlencoded"),
        (b"{}", "text/plain"),
    ],
)
def test_un_corps_illisible_est_refuse(client: Client, corps: bytes, type_de_contenu: str) -> None:
    reponse = client.generic("POST", URL, corps, content_type=type_de_contenu)

    assert (reponse.status_code, reponse.json()) == (400, {"corps": ["invalide"]})


def test_un_type_de_contenu_avec_jeu_de_caracteres_est_accepte(client: Client) -> None:
    reponse = client.post(URL, json.dumps(saisie()), content_type="application/json; charset=utf-8")

    assert reponse.status_code == 201


@pytest.mark.parametrize("valeur", ["https://exemple.test", 0, False, []])
def test_le_champ_piege_simule_un_succes(client: Client, valeur: object) -> None:
    reponse = poster(client, site_web=valeur, nom="")

    assert reponse.status_code == 201
    assert list(reponse.json()) == ["reference"]
    assert re.fullmatch(REFERENCE, reponse.json()["reference"])
    assert not Message.objects.exists()
    assert not EnvoiCourriel.objects.exists()


def test_le_sixieme_envoi_d_une_adresse_ip_est_refuse(client: Client) -> None:
    for n in range(5):
        assert poster(client, courriel=f"personne{n}@fbse.test").status_code == 201

    refuse = poster(client, courriel="personne5@fbse.test")

    assert (refuse.status_code, refuse.content) == (429, b"")
    assert Message.objects.count() == 5
    assert poster(client, courriel="personne5@fbse.test", ip="203.0.113.8").status_code == 201


def test_le_quatrieme_envoi_d_une_adresse_e_mail_est_refuse(client: Client) -> None:
    for n in range(3):
        assert poster(client, ip=f"203.0.113.{n}").status_code == 201

    assert poster(client, ip="203.0.113.9", courriel="Personne@FBSE.test").status_code == 429


def test_les_ecritures_d_un_meme_domaine_partagent_la_limite(client: Client) -> None:
    domaines = ["example.org", "exam\u00adple.org", "example\u200b.org"]
    for n, domaine in enumerate(domaines):
        assert poster(client, ip=f"203.0.113.{n}", courriel=f"victime@{domaine}").status_code == 201

    assert poster(client, ip="203.0.113.9", courriel="Victime@\uff25xample.org").status_code == 429
    assert set(Message.objects.values_list("courriel", flat=True)) == {"victime@example.org"}
    assert set(EnvoiCourriel.objects.filter(type_message="contact_accuse").values_list("destinataire", flat=True)) == {
        "victime@example.org"
    }


def test_un_domaine_non_encodable_est_refuse(client: Client) -> None:
    reponse = poster(client, courriel="victime@ex\u2063ample.org")

    assert (reponse.status_code, reponse.json()) == (400, {"courriel": ["invalide"]})
    assert not Message.objects.exists()
    assert not EnvoiCourriel.objects.exists()


def test_une_valeur_de_x_forwarded_for_ajoutee_par_le_client_ne_compte_pas(client: Client) -> None:
    for n in range(5):
        assert poster(client, courriel=f"personne{n}@fbse.test", ip=f"10.0.0.{n}, 203.0.113.7").status_code == 201

    assert poster(client, courriel="autre@fbse.test", ip="10.0.0.99, 203.0.113.7").status_code == 429


def test_les_saisies_refusees_ne_consomment_pas_la_limite(client: Client) -> None:
    for _ in range(6):
        assert poster(client, nom="").status_code == 400

    for _ in range(3):
        assert poster(client).status_code == 201


def test_un_enregistrement_en_echec_rend_la_place_sans_trace(client: Client, caplog: pytest.LogCaptureFixture) -> None:
    def en_panne(executer: Any, sql: str, *reste: Any) -> Any:
        if sql.startswith('INSERT INTO "contact_message"'):
            raise DatabaseError("Failing row contains (NomMarqueur, adresse-marqueur@fbse.test)")
        return executer(sql, *reste)

    with connection.execute_wrapper(en_panne), caplog.at_level(logging.DEBUG):
        for _ in range(4):
            refus = poster(client)
            assert (refus.status_code, refus.content) == (500, b"")

    assert "Message de contact non enregistré (DatabaseError)" in caplog.text
    assert not [r for r in caplog.records if r.exc_info]
    assert "arqueur" not in caplog.text
    assert not Message.objects.exists()
    assert poster(client).status_code == 201


@pytest.mark.usefixtures("redis_injoignable")
def test_redis_injoignable_le_message_est_enregistre(client: Client) -> None:
    assert poster(client).status_code == 201
    assert Message.objects.count() == 1


def test_rien_de_la_saisie_dans_les_journaux(client: Client, caplog: pytest.LogCaptureFixture, settings: Any) -> None:
    marques = {
        "objet": "signalement",
        "nom": "NomMarqueur",
        "courriel": "adresse-marqueur@fbse.test",
        "message": "TexteMarqueur, assez long pour passer.",
        "page_concernee": "PageMarqueur",
    }
    ip = "203.0.113.77"

    with caplog.at_level(logging.DEBUG):
        assert poster(client, ip=ip, **marques).status_code == 201
        assert poster(client, ip=ip, **marques | {"objet": "presse", "media": "MediaMarqueur"}).status_code == 201
        assert poster(client, ip=ip, **marques | {"nom": "NomMarqueur\nx"}).status_code == 400
        assert poster(client, ip=ip, **marques).status_code == 201
        assert poster(client, ip=ip, **marques).status_code == 429
        assert poster(client, ip=ip, site_web="PiegeMarqueur", **marques).status_code == 201
        settings.CACHES = {"default": {**settings.CACHES["default"], "LOCATION": "redis://127.0.0.1:1"}}
        assert poster(client, ip=ip, **marques).status_code == 201

    assert "Limites d'envoi indisponibles" in caplog.text
    assert "Marqueur" not in caplog.text
    assert "marqueur" not in caplog.text
    assert ip not in caplog.text
