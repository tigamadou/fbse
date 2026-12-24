import logging
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

import pytest
from django.conf import settings
from django.core.cache import cache
from django.core.cache.backends.redis import RedisCache
from redis import Redis

from apps.contact import limites
from apps.contact.limites import DUREE, PAR_COURRIEL, PAR_IP, liberer, reserver

pytestmark = pytest.mark.usefixtures("compteurs_neufs")

IP = "203.0.113.7"


def adresses(nombre: int, debut: int = 0) -> list[str]:
    return [f"personne{n}@fbse.test" for n in range(debut, debut + nombre)]


def test_des_reservations_simultanees_ne_depassent_pas_la_limite() -> None:
    depart = Barrier(20)

    def envoyer(courriel: str) -> bool:
        depart.wait()
        return reserver(IP, courriel)

    with ThreadPoolExecutor(20) as fils:
        resultats = list(fils.map(envoyer, adresses(20)))

    assert resultats.count(True) == PAR_IP


@pytest.mark.parametrize("ip", [IP, ""])
def test_le_compteur_a_une_echeance(ip: str) -> None:
    reserver(ip, "a@fbse.test")

    client = Redis.from_url(str(settings.CACHES["default"]["LOCATION"]))
    for cle in (limites._cle("ip", limites._visiteur(ip)), limites._cle("courriel", "a@fbse.test")):
        assert 0 < client.ttl(cache.make_key(cle)) <= DUREE


def test_les_cles_ne_portent_ni_adresse_ni_ip() -> None:
    cle = limites._cle("courriel", "a@fbse.test")

    assert cle.startswith("contact:limite:courriel:")
    assert "a@fbse.test" not in cle
    assert " " not in cle


def test_les_adresses_inconnues_partagent_un_compteur() -> None:
    for courriel in adresses(PAR_IP):
        assert reserver("", courriel)

    assert not reserver("", "autre@fbse.test")
    assert reserver(IP, "autre@fbse.test")


def test_deux_adresses_ipv6_du_meme_reseau_partagent_la_limite() -> None:
    for courriel in adresses(PAR_IP):
        assert reserver("2001:db8:1:2::1", courriel)

    assert not reserver("2001:db8:1:2:ffff:ffff:ffff:ffff", "autre@fbse.test")
    assert reserver("2001:db8:1:3::1", "autre@fbse.test")


def test_la_casse_de_l_adresse_ne_change_pas_le_compteur() -> None:
    for n in range(PAR_COURRIEL):
        assert reserver(f"203.0.113.{n}", "personne@fbse.test")

    assert not reserver(IP, "PERSONNE@fbse.test")


def test_un_envoi_refuse_ne_prend_aucune_place() -> None:
    for n in range(PAR_COURRIEL):
        assert reserver(f"198.51.100.{n}", "prise@fbse.test")
    for _ in range(PAR_IP):
        assert not reserver(IP, "prise@fbse.test")

    for courriel in adresses(PAR_IP):
        assert reserver(IP, courriel)
    assert not reserver(IP, "libre@fbse.test")
    # Le refus venu de l'adresse IP n'a rien pris à l'adresse e-mail
    for n in range(PAR_COURRIEL):
        assert reserver(f"198.51.100.{n}", "libre@fbse.test")


def test_liberer_rend_la_place() -> None:
    for courriel in adresses(PAR_IP):
        reserver(IP, courriel)
    assert not reserver(IP, "autre@fbse.test")

    liberer(IP, adresses(1)[0])

    assert reserver(IP, "autre@fbse.test")


def test_liberer_un_compteur_expire_est_sans_effet() -> None:
    liberer(IP, "a@fbse.test")

    for courriel in adresses(PAR_IP):
        assert reserver(IP, courriel)
    assert not reserver(IP, "autre@fbse.test")


def test_un_compteur_qui_expire_entre_deux_appels_est_rouvert(monkeypatch: pytest.MonkeyPatch) -> None:
    incr = RedisCache.incr
    expirations = [True]

    def expirer_une_fois(self: RedisCache, cle: str) -> int:
        if expirations:
            expirations.pop()
            self.delete(cle)
        return incr(self, cle)

    # Sur la classe : « cache » n'est qu'un mandataire de la connexion du moment
    monkeypatch.setattr(RedisCache, "incr", expirer_une_fois)

    assert reserver(IP, "a@fbse.test")
    assert expirations == []


@pytest.mark.usefixtures("redis_injoignable")
def test_redis_injoignable_laisse_passer(caplog: pytest.LogCaptureFixture) -> None:
    with caplog.at_level(logging.DEBUG):
        assert reserver(IP, "personne@fbse.test")
        liberer(IP, "personne@fbse.test")

    assert [r.getMessage() for r in caplog.records if r.name == limites.__name__] == [
        "Limites d'envoi indisponibles"
    ] * 2
    assert "personne@fbse.test" not in caplog.text
    assert IP not in caplog.text
