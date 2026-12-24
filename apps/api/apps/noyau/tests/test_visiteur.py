import pytest
from django.test import RequestFactory

from apps.noyau.visiteur import adresse_visiteur


def adresse(entete: str | None, distante: str = "10.0.0.2") -> str:
    requete = RequestFactory().get("/")
    requete.META["REMOTE_ADDR"] = distante
    if entete is not None:
        requete.META["HTTP_X_FORWARDED_FOR"] = entete
    return adresse_visiteur(requete)


def test_derniere_valeur() -> None:
    assert adresse("198.51.100.9, 203.0.113.7") == "203.0.113.7"


def test_sans_entete_remote_addr() -> None:
    assert adresse(None) == "10.0.0.2"


@pytest.mark.parametrize(
    ("entete", "attendu"),
    [
        ("2001:DB8:0:0:0:0:0:1", "2001:db8::1"),
        ("::ffff:203.0.113.7", "203.0.113.7"),
        ("2001:db8::1%eth0", "2001:db8::1"),
    ],
)
def test_ipv6_normalisee(entete: str, attendu: str) -> None:
    assert adresse(entete) == attendu


@pytest.mark.parametrize(
    "entete",
    ["", "inconnu", "203.0.113.7:4000", "[2001:db8::1]", "203.0.113.7,", "203.0.113.7, abc", "1" * 5000],
)
def test_valeur_mal_formee_ignoree(entete: str) -> None:
    assert adresse(entete) == "10.0.0.2"


def test_rien_de_valide() -> None:
    assert adresse("abc", distante="") == ""
