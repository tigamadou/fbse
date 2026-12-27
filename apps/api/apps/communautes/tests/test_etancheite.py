"""L'adresse d'un groupe n'est dans aucune réponse : seul le lien court la connaît (spec 3c, § 9, § 11)."""

from collections.abc import Iterator
from datetime import date
from typing import Any

import pytest
from django.test import Client

from apps.communautes.tests.fabriques import creer_communaute, creer_lien_de_jonction
from apps.jeux.tests.fabriques import creer_jeu
from apps.liens.services import creer_lien
from apps.lieux.tests.fabriques import creer_lieu

pytestmark = pytest.mark.django_db

GROUPES = {
    "wa": "https://chat.whatsapp.com/AdresseSecreteWa",
    "dc": "https://discord.gg/AdresseSecreteDc",
    "tg": "https://t.me/AdresseSecreteTg",
    "fb": "https://facebook.com/groups/AdresseSecreteFb",
}
CONTACT = ("Responsable Reconnaissable", "+229 01 99 88 77 66", "reconnaissable@salle.example")
ADRESSES = (
    "communautes/tkc",
    "communautes/voisine",
    "communautes",
    "accueil",
    "jeux/tekken-8",
    "liens/k/tkc",
    "liens/k/tkc/wa",
)


@pytest.fixture(autouse=True)
def monde() -> None:
    jeu = creer_jeu(slug="tekken-8")
    nom, telephone, courriel = CONTACT
    lieu = creer_lieu(
        responsable_nom=nom, responsable_telephone=telephone, responsable_courriel=courriel, accord_le=date(2026, 1, 1)
    )
    for slug, sigle in (("tkc", "TKC"), ("voisine", "VO")):
        communaute = creer_communaute(jeu=jeu, slug=slug, sigle=sigle, lieu_habituel=lieu, membres=10)
        for rang, (service, adresse) in enumerate(GROUPES.items()):
            controle = date(2026, 1, 1) if rang % 2 == 0 else None
            creer_lien_de_jonction(communaute, service=service, adresse=f"{adresse}{sigle}", controle_le=controle)
        creer_lien("k", str(communaute.pk), slug)


def cles(valeur: Any) -> Iterator[str]:
    if isinstance(valeur, dict):
        yield from valeur
        valeur = list(valeur.values())
    if isinstance(valeur, list):
        for element in valeur:
            yield from cles(element)


@pytest.mark.parametrize("langue", ["fr", "en"])
@pytest.mark.parametrize("adresse", ADRESSES)
def test_ni_adresse_de_groupe_ni_personne(client: Client, adresse: str, langue: str) -> None:
    reponse = client.get(f"/api/v1/{adresse}?langue={langue}")

    assert reponse.status_code == 200
    corps = reponse.content.decode()
    entetes = " ".join(reponse.headers.values())
    for interdit in ("AdresseSecrete", "chat.whatsapp", "discord.gg", "t.me/", "facebook.com", *CONTACT):
        assert interdit not in corps
        assert interdit not in entetes
    nommees = {cle for cle in cles(reponse.json()) if "responsable" in cle or "membre" in cle}
    # Des nombres seulement
    assert nommees <= {"membres"}
