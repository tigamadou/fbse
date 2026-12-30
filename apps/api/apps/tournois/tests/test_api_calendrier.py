"""Le calendrier d'un mois et son état (spec 4a, § 8 et § 11)."""

from collections.abc import Callable
from datetime import UTC, date, datetime, timedelta
from typing import Any

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.federation.models import Departement
from apps.jeux.tests.fabriques import creer_jeu
from apps.jeux.tests.test_lecture_coherente import lire_pendant
from apps.lieux.tests.fabriques import creer_lieu
from apps.tournois.models import Tournoi
from apps.tournois.tests.fabriques import creer_tournoi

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


def tournoi(debut: str = "2026-10-20", fin: str | None = None, **champs: Any) -> Tournoi:
    return creer_tournoi(debut=date.fromisoformat(debut), fin=date.fromisoformat(fin or debut), **champs)


def lire(client: Client, **parametres: Any) -> Any:
    reponse = client.get("/api/v1/calendrier", parametres)
    assert reponse.status_code == 200
    return reponse.json()


def jours_de(reponse: Any, slug: str) -> list[str]:
    return [jour["jour"] for jour in reponse["jours"] if slug in jour["tournois"]]


def plage(debut: str, fin: str) -> list[str]:
    premier = date.fromisoformat(debut)
    nombre = (date.fromisoformat(fin) - premier).days + 1
    return [(premier + timedelta(days=rang)).isoformat() for rang in range(nombre)]


def test_grille_octobre_2026(client: Client) -> None:
    reponse = lire(client, mois="2026-10")

    assert [jour["jour"] for jour in reponse["jours"]] == plage("2026-09-28", "2026-11-01")
    assert len(reponse["jours"]) == 35
    assert all(jour["tournois"] == [] for jour in reponse["jours"])
    assert reponse["tournois"] == {}
    assert reponse["filtres"]["departements"] == [
        {"cle": cle, "nom": str(Departement(cle).label)} for cle in Departement.values
    ]


def test_a_cheval_sur_deux_annees(client: Client) -> None:
    tournoi("2026-12-28", "2027-01-03", slug="fetes")

    decembre, janvier = lire(client, mois="2026-12"), lire(client, mois="2027-01")

    for reponse in (decembre, janvier):
        assert jours_de(reponse, "fetes") == plage("2026-12-28", "2027-01-03")
        assert list(reponse["tournois"]) == ["fetes"]
    assert (decembre["suivant"], janvier["precedent"]) == ("2027-01", "2026-12")


def test_plusieurs_semaines(client: Client) -> None:
    tournoi("2026-09-20", "2026-10-14", slug="ligue")

    reponse = lire(client, mois="2026-10")

    assert jours_de(reponse, "ligue") == plage("2026-09-28", "2026-10-14")


def test_bords_de_la_grille(client: Client) -> None:
    """Grille d'octobre 2026 : du 28 septembre au 1er novembre, un seul jour suffit pour y figurer."""
    tournoi("2026-09-20", "2026-09-28", slug="finit-au-premier-jour")
    tournoi("2026-11-01", "2026-11-05", slug="commence-au-dernier-jour")
    tournoi("2026-09-20", "2026-09-27", slug="finit-la-veille")
    tournoi("2026-11-02", "2026-11-05", slug="commence-le-lendemain")

    reponse = lire(client, mois="2026-10")

    assert set(reponse["tournois"]) == {"finit-au-premier-jour", "commence-au-dernier-jour"}
    assert jours_de(reponse, "finit-au-premier-jour") == ["2026-09-28"]
    assert jours_de(reponse, "commence-au-dernier-jour") == ["2026-11-01"]


def test_tournoi_qui_couvre_toute_la_grille(client: Client) -> None:
    tournoi("2026-09-27", "2026-11-02", slug="saison")

    reponse = lire(client, mois="2026-10")

    assert list(reponse["tournois"]) == ["saison"]
    assert jours_de(reponse, "saison") == plage("2026-09-28", "2026-11-01")


def test_ordre_dans_un_jour(client: Client) -> None:
    tournoi("2026-10-20", slug="zoo", nom_fr="Zoo")
    tournoi("2026-10-20", slug="b", nom_fr="Épée")
    tournoi("2026-10-20", slug="a", nom_fr="epee")
    tournoi("2026-10-19", "2026-10-20", slug="avant", nom_fr="Zut")

    jour = next(j for j in lire(client)["jours"] if j["jour"] == "2026-10-20")

    assert jour["tournois"] == ["avant", "a", "b", "zoo"]


@pytest.mark.parametrize(
    "mois", ["", "2026-13", "2026-00", "26-10", "1999-12", "2101-01", "9999-12", "x", "\x00", "2026-1", "٢٠٢٦-١٠"]
)
def test_mois_absent_ou_mal_forme(client: Client, maintenant: Fixer, mois: str) -> None:
    maintenant("2027-03-15T12:00Z")

    assert lire(client, mois=mois)["mois"] == "2027-03"


@pytest.mark.parametrize(
    ("mois", "premier", "dernier"), [("2000-01", "1999-12-27", "2000-02-06"), ("2100-12", "2100-11-29", "2101-01-02")]
)
def test_mois_aux_bornes_des_annees(client: Client, mois: str, premier: str, dernier: str) -> None:
    reponse = lire(client, mois=mois)

    assert reponse["mois"] == mois
    assert (reponse["jours"][0]["jour"], reponse["jours"][-1]["jour"]) == (premier, dernier)


def test_aujourdhui_au_benin(client: Client, maintenant: Fixer) -> None:
    maintenant("2026-10-31T23:30Z")

    reponse = lire(client)

    assert (reponse["aujourdhui"], reponse["mois"]) == ("2026-11-01", "2026-11")


def navigation(client: Client, **parametres: Any) -> tuple[str | None, str | None]:
    reponse = lire(client, **parametres)
    return reponse["precedent"], reponse["suivant"]


def test_bornes_d_une_base_vide(client: Client) -> None:
    assert navigation(client) == (None, None)


def test_bornes(client: Client) -> None:
    tournoi("2026-08-15", statut=Tournoi.Statut.TERMINE)
    tournoi("2026-11-30", "2026-12-02")
    tournoi("2026-05-01", statut=Tournoi.Statut.BROUILLON)
    tournoi("2027-09-01", statut=Tournoi.Statut.ANNULE)

    assert navigation(client, mois="2026-08") == (None, "2026-09")
    assert navigation(client, mois="2026-10") == ("2026-09", "2026-11")
    assert navigation(client, mois="2026-12") == ("2026-11", None)
    assert navigation(client, mois="2027-06") == ("2027-05", None)
    assert navigation(client, mois="2026-05") == (None, "2026-06")
    # Les filtres ne changent pas les bornes
    assert navigation(client, mois="2026-10", jeu="inconnu", departement="zou") == ("2026-09", "2026-11")


def test_bornes_elargies_au_mois_en_cours(client: Client) -> None:
    tournoi("2027-02-01")

    assert navigation(client) == (None, "2026-11")
    assert navigation(client, mois="2027-02") == ("2027-01", None)


def test_bornes_dans_les_annees_servies(client: Client) -> None:
    tournoi("1998-01-01", statut=Tournoi.Statut.TERMINE)
    tournoi("2105-01-01")

    assert navigation(client, mois="2000-01") == (None, "2000-02")
    assert navigation(client, mois="2100-12") == ("2100-11", None)


@pytest.mark.parametrize(
    ("parametres", "attendus"),
    [
        ({"jeu": "tekken"}, {"zou", "distant"}),
        ({"jeu": ["tekken", "fc"]}, {"zou", "rattache", "distant"}),
        ({"jeu": "inconnu"}, {"zou", "rattache", "distant"}),
        ({"departement": "zou"}, {"zou"}),
        ({"departement": "borgou"}, {"rattache"}),
        ({"departement": "en-ligne"}, {"distant"}),
        ({"departement": "x"}, {"zou", "rattache", "distant"}),
        ({"jeu": "tekken", "departement": "zou"}, {"zou"}),
        ({"jeu": "fc", "departement": "zou"}, set()),
        ({"statut": "annule", "tri": "nom", "q": "x", "categorie": "jeunes"}, {"zou", "rattache", "distant"}),
    ],
)
def test_filtres(client: Client, parametres: dict[str, Any], attendus: set[str]) -> None:
    tekken, fc = creer_jeu(slug="tekken"), creer_jeu(slug="fc")
    tournoi(slug="zou", jeux=[tekken], departement="zou")
    tournoi(slug="rattache", jeux=[fc], lieu_accueil=creer_lieu(departement="borgou"))
    tournoi(slug="distant", jeux=[tekken, fc], en_ligne=True)

    reponse = lire(client, **parametres)

    assert set(reponse["tournois"]) == attendus
    assert {slug for jour in reponse["jours"] for slug in jour["tournois"]} == attendus
    assert [jeu["slug"] for jeu in reponse["filtres"]["jeux"]] == ["tekken", "fc"]


def test_visibles(client: Client) -> None:
    tournoi(slug="ouvert", statut=Tournoi.Statut.INSCRIPTIONS_OUVERTES)
    tournoi(slug="en-cours", statut=Tournoi.Statut.EN_COURS)
    tournoi(slug="termine", statut=Tournoi.Statut.TERMINE)
    tournoi(slug="annule", statut=Tournoi.Statut.ANNULE)
    tournoi(slug="brouillon", statut=Tournoi.Statut.BROUILLON)

    reponse = lire(client)

    assert set(reponse["tournois"]) == {"ouvert", "en-cours", "termine"}
    assert {fiche["statut"] for fiche in reponse["tournois"].values()} == {"a-venir", "en-cours", "termine"}
    assert "inscriptions-ouvertes" not in str(reponse)


def test_reponse_et_langue(client: Client) -> None:
    jeu = creer_jeu(slug="tekken-8", nom="Tekken 8", code="TK8")
    tournoi(
        "2026-10-10",
        "2026-10-11",
        slug="coupe",
        jeux=[jeu],
        nom_fr="Coupe",
        nom_en="Cup",
        lieu_fr="Salle des fêtes",
        lieu_en="Village hall",
    )

    assert lire(client, langue="en")["tournois"] == {
        "coupe": {
            "slug": "coupe",
            "nom": "Cup",
            "langue": "en",
            "debut": "2026-10-10",
            "fin": "2026-10-11",
            "statut": "a-venir",
            "jeux": [{"slug": "tekken-8", "nom": "Tekken 8", "code": "TK8"}],
            "format": {"participants": "joueurs", "titulaires": None},
            "en_ligne": False,
            "lieu": "Village hall",
        }
    }
    assert client.get("/api/v1/calendrier", {"langue": "de"}).status_code == 400


@pytest.mark.parametrize("valeur", ["\x00", "x" * 300])
@pytest.mark.parametrize("parametre", ["mois", "jeu", "departement"])
def test_valeurs_hostiles(client: Client, parametre: str, valeur: str) -> None:
    tournoi()

    lire(client, **{parametre: valeur})


def test_requetes_constantes(client: Client) -> None:
    jeu = creer_jeu(slug="a")

    def requetes() -> int:
        with CaptureQueriesContext(connection) as capture:
            lire(client, jeu="a")
        return len(capture)

    tournoi(jeux=[jeu], lieu_accueil=creer_lieu())
    reference = requetes()

    for _ in range(20):
        tournoi(jeux=[jeu], lieu_accueil=creer_lieu())

    assert requetes() == reference


@pytest.mark.django_db(transaction=True)
def test_instantane(client: Client) -> None:
    tournoi("2026-10-20", slug="avant")

    def ajouter() -> None:
        tournoi("2027-05-01", slug="pendant")

    reponse = lire_pendant(client, "calendrier", "tournois_tournoijeu", ajouter)

    assert (list(reponse["tournois"]), reponse["suivant"]) == (["avant"], None)
    assert Tournoi.objects.count() == 2


def test_etat(client: Client) -> None:
    with CaptureQueriesContext(connection) as capture:
        etat = client.get("/api/v1/etats/calendrier")

    assert (etat.status_code, etat.content) == (204, b"")
    # La base est interrogée : en panne, la route répond 503
    assert len(capture) == 1
    assert client.post("/api/v1/etats/calendrier").status_code == 405
    assert client.post("/api/v1/calendrier").status_code == 405
    for reponse in (etat, client.get("/api/v1/calendrier")):
        assert "no-store" in reponse.headers["Cache-Control"]
