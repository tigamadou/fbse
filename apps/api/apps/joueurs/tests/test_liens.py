from collections.abc import Callable
from typing import Any

import pytest
from django.test import Client

from apps.joueurs.liens import code_souhaite, trouver
from apps.joueurs.models import Joueur
from apps.joueurs.services import DonneesJoueur, enregistrer_joueur
from apps.liens.contrat import Indisponible
from apps.liens.models import Lien
from apps.liens.services import ALPHABET, creer_lien
from apps.selections.tests.fabriques import creer_ligne, creer_selection

pytestmark = pytest.mark.django_db


def donnees(**champs: Any) -> DonneesJoueur:
    valeurs: dict[str, Any] = {"pseudo": "Kpakpato", "mineur": False, "masque": False}
    return DonneesJoueur(**(valeurs | champs))


def code_de(joueur: Joueur) -> str:
    return Lien.objects.get(prefixe="j", cible=str(joueur.pk)).code


@pytest.mark.parametrize(
    ("departement", "francais", "anglais"),
    [
        ("littoral", "Profil joueur · Littoral", "Player profile · Littoral"),
        ("oueme", "Profil joueur · Ouémé", "Player profile · Ouémé"),
        ("", "Profil joueur", "Player profile"),
    ],
)
def test_le_lien_court_mene_au_profil(client: Client, departement: str, francais: str, anglais: str) -> None:
    enregistrer_joueur(donnees(departement=departement))

    aller = client.get("/api/v1/liens/j/kpakpato/aller")
    assert (aller.status_code, aller["Location"]) == (302, "/joueurs/kpakpato")
    for langue, surtitre in (("fr", francais), ("en", anglais)):
        reponse = client.get(f"/api/v1/liens/j/kpakpato?langue={langue}").json()
        assert (reponse["titre"], reponse["surtitre"], reponse["page"]) == ("Kpakpato", surtitre, "/joueurs/kpakpato")
        assert set(reponse) == {"prefixe", "code", "adresse_courte", "page", "titre", "surtitre", "langue"}


def reponses(client: Client, code: str) -> list[tuple[int, bytes]]:
    adresses = (f"/api/v1/liens/j/{code}/aller", f"/api/v1/liens/j/{code}?langue=en")
    return [(reponse.status_code, reponse.content) for reponse in map(client.get, adresses)]


def mineur() -> str:
    return code_de(enregistrer_joueur(donnees(mineur=True)))


def age_inconnu() -> str:
    joueur = Joueur.objects.create(pseudo="Kpakpato", slug="kpakpato")
    creer_lien("j", str(joueur.pk), "kpakpato")
    return "kpakpato"


def masque() -> str:
    return code_de(enregistrer_joueur(donnees(masque=True)))


def en_jeunes() -> str:
    joueur = enregistrer_joueur(donnees())
    creer_ligne(creer_selection(categorie="jeunes"), joueur)
    return code_de(joueur)


def supprime() -> str:
    joueur = enregistrer_joueur(donnees())
    code = code_de(joueur)
    joueur.delete()
    return code


@pytest.mark.parametrize("cas", [mineur, age_inconnu, masque, en_jeunes, supprime])
def test_un_joueur_non_affichable_repond_comme_un_inconnu(client: Client, cas: Callable[[], str]) -> None:
    inconnu = reponses(client, "inconnu")
    assert [statut for statut, _ in inconnu] == [404, 404]

    assert reponses(client, cas()) == inconnu


@pytest.mark.parametrize("cible", ["x", "²", "-1", "9" * 30, "999999999"])
def test_une_cible_absente_ou_illisible_n_est_pas_publiee(cible: str) -> None:
    assert trouver(cible) is Indisponible.NON_PUBLIE


def test_redevenu_affichable_le_joueur_retrouve_son_code(client: Client) -> None:
    joueur = enregistrer_joueur(donnees())
    enregistrer_joueur(donnees(masque=True), joueur)
    assert client.get("/api/v1/liens/j/kpakpato/aller").status_code == 404

    enregistrer_joueur(donnees(), joueur)

    assert client.get("/api/v1/liens/j/kpakpato/aller").status_code == 302
    assert Lien.objects.filter(prefixe="j").count() == 1


def tire_au_sort(code: str) -> bool:
    return len(code) == 4 and set(code) <= set(ALPHABET)


@pytest.mark.parametrize("pseudo", ["coffi_fc", "z", "a" * 17])
def test_une_adresse_qui_ne_fait_pas_un_code_est_remplacee(pseudo: str) -> None:
    joueur = enregistrer_joueur(donnees(pseudo=pseudo))

    assert joueur.slug == pseudo
    assert tire_au_sort(code_de(joueur))


def test_un_code_deja_pris_est_remplace() -> None:
    creer_lien("j", "0", "sika")

    assert tire_au_sort(code_de(enregistrer_joueur(donnees(pseudo="Sika"))))


@pytest.mark.parametrize("valeur", ["KO", "\u212aO"])
def test_code_souhaite(valeur: str) -> None:
    assert code_souhaite(valeur) == ("ko" if valeur.isascii() else None)


def test_le_lien_court_ne_dit_pas_le_nom(client: Client) -> None:
    joueur = enregistrer_joueur(donnees(prenom="Rodrigue", nom="Ahouansou"))

    assert code_de(joueur) == "kpakpato"
    for langue in ("fr", "en"):
        texte = client.get(f"/api/v1/liens/j/kpakpato?langue={langue}").content.decode()
        assert "Kpakpato" in texte
        assert "Rodrigue" not in texte
        assert "Ahouansou" not in texte
