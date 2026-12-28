"""L'annuaire des tournois : lignes, filtres, tris, pagination et état (spec 4a, § 7 et § 11)."""

from collections.abc import Callable
from datetime import UTC, date, datetime, timedelta
from typing import Any

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.communautes.tests.fabriques import creer_communaute
from apps.federation.models import Departement
from apps.inscriptions.tests.fabriques import creer_epreuve, creer_inscription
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
    reponse = client.get("/api/v1/tournois", parametres)
    assert reponse.status_code == 200
    return reponse.json()


def slugs(reponse: Any) -> list[str]:
    return [ligne["slug"] for ligne in reponse["tournois"]]


def test_ligne_entiere(client: Client) -> None:
    jeu = creer_jeu(slug="tekken-8", nom="Tekken 8", code="TK8", ordre=1)
    autre = creer_jeu(slug="ea-fc", nom="EA FC", code="FC", ordre=2)
    creer_jeu(actif=False)
    lieu = creer_lieu(nom="Palais des Sports", ville="Cotonou", departement="littoral")
    epreuve = creer_epreuve(
        places=128,
        jeux=[jeu],
        slug="open-tekken",
        nom_fr="Open Tekken",
        debut=date(2026, 10, 10),
        fin=date(2026, 10, 11),
        lieu_accueil=lieu,
    )
    for _ in range(3):
        creer_inscription(epreuve)
    creer_inscription(epreuve, etat="retiree")

    assert lire(client) == {
        "base": 1,
        "total": 1,
        "page": 1,
        "par_page": 20,
        "tournois": [
            {
                "slug": "open-tekken",
                "nom": "Open Tekken",
                "langue": "fr",
                "debut": "2026-10-10",
                "fin": "2026-10-11",
                "statut": "a-venir",
                "jeux": [{"slug": "tekken-8", "nom": "Tekken 8", "code": "TK8"}],
                "format": {"participants": "joueurs", "titulaires": None},
                "en_ligne": False,
                "lieu": "Palais des Sports, Cotonou",
                "label": "officiel",
                "categorie": "open",
                "departement": {"cle": "littoral", "nom": "Littoral"},
                "inscrits": 3,
                "places": 128,
                "ouverture": None,
            }
        ],
        "filtres": {
            "jeux": [
                {"slug": "tekken-8", "nom": "Tekken 8", "code": "TK8"},
                {"slug": autre.slug, "nom": "EA FC", "code": "FC"},
            ],
            "departements": [{"cle": cle, "nom": str(Departement(cle).label)} for cle in Departement.values],
            "lieu": None,
            "communaute": None,
        },
    }


def test_ligne_de_teams_plusieurs_jeux_et_en_ligne(client: Client) -> None:
    premier, second = creer_jeu(), creer_jeu()
    mixte = tournoi(slug="mixte", nom_en="Mixed", jeux=[second, premier], en_ligne=True)
    mixte.liaisons.filter(jeu=second).update(participants="teams", titulaires=5, places=8)
    mixte.liaisons.filter(jeu=premier).update(places=16)
    teams = tournoi("2026-10-21", slug="teams", jeux=[premier, second])
    teams.liaisons.update(participants="teams", titulaires=5)

    ligne, commune = lire(client)["tournois"]

    assert [jeu["slug"] for jeu in ligne["jeux"]] == [second.slug, premier.slug]
    assert (ligne["format"], ligne["places"], ligne["departement"]) == (None, None, None)
    assert (ligne["en_ligne"], ligne["lieu"]) == (True, "En ligne")
    assert lire(client, langue="en")["tournois"][0]["lieu"] == "Online"
    assert commune["format"] == {"participants": "teams", "titulaires": 5}
    assert commune["places"] is None


def test_langue(client: Client) -> None:
    tournoi(slug="traduit", nom_fr="Coupe", nom_en="Cup", lieu_fr="Salle des fêtes", lieu_en="Village hall")
    tournoi("2026-10-21", slug="incomplet", nom_fr="Ligue", nom_en="League", lieu_fr="Salle des fêtes")

    traduit, incomplet = lire(client, langue="en")["tournois"]

    assert (traduit["langue"], traduit["nom"], traduit["lieu"]) == ("en", "Cup", "Village hall")
    assert (incomplet["langue"], incomplet["nom"], incomplet["lieu"]) == ("fr", "Ligue", "Salle des fêtes")
    assert client.get("/api/v1/tournois", {"langue": "de"}).status_code == 400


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
    tournoi(ouverture_inscriptions=date.fromisoformat(ouverture))

    assert lire(client)["tournois"][0]["ouverture"] == servie


def test_liste_par_defaut(client: Client) -> None:
    tournoi("2026-10-08", slug="proche", statut=Tournoi.Statut.INSCRIPTIONS_OUVERTES)
    tournoi("2026-10-09", slug="en-cours", statut=Tournoi.Statut.EN_COURS)
    tournoi(slug="brouillon", statut=Tournoi.Statut.BROUILLON)
    tournoi(slug="termine", statut=Tournoi.Statut.TERMINE)
    tournoi(slug="annule", statut=Tournoi.Statut.ANNULE)

    reponse = lire(client)

    assert slugs(reponse) == ["en-cours", "proche"]
    assert [ligne["statut"] for ligne in reponse["tournois"]] == ["en-cours", "a-venir"]
    assert (reponse["total"], reponse["base"]) == (2, 3)


@pytest.mark.parametrize(
    ("demandee", "servie", "nombre"),
    [("", 1, 20), ("2", 2, 1), ("0", 1, 20), ("abc", 1, 20), ("999", 2, 1), ("9" * 30, 2, 1)],
)
def test_pagination(client: Client, demandee: str, servie: int, nombre: int) -> None:
    for _ in range(21):
        tournoi()

    reponse = lire(client, page=demandee)

    assert (reponse["page"], len(reponse["tournois"])) == (servie, nombre)
    assert (reponse["total"], reponse["base"], reponse["par_page"]) == (21, 21, 20)


def test_base_vide(client: Client) -> None:
    reponse = lire(client)

    assert (reponse["base"], reponse["total"], reponse["page"], reponse["tournois"]) == (0, 0, 1, [])


def test_parametres_inconnus_ignores(client: Client) -> None:
    tournoi()

    assert lire(client, x="1", y="\x00") == lire(client)


def peupler(nombre: int) -> None:
    for _ in range(nombre):
        epreuve = creer_epreuve(debut=date(2026, 10, 20), fin=date(2026, 10, 21), lieu_accueil=creer_lieu())
        creer_inscription(epreuve)


def requetes(client: Client, **parametres: Any) -> int:
    with CaptureQueriesContext(connection) as capture:
        lire(client, **parametres)
    return len(capture)


def test_requetes_constantes(client: Client) -> None:
    peupler(1)
    reference = requetes(client)

    peupler(20)

    assert requetes(client) == reference
    assert requetes(client, page="2") == reference


@pytest.mark.django_db(transaction=True)
def test_instantane(client: Client) -> None:
    tournoi(slug="avant")

    def ajouter() -> None:
        tournoi(slug="pendant")

    reponse = lire_pendant(client, "tournois", "tournois_tournoijeu", ajouter)

    assert (slugs(reponse), reponse["total"], reponse["base"]) == (["avant"], 1, 1)
    assert Tournoi.objects.count() == 2


def test_etat(client: Client) -> None:
    with CaptureQueriesContext(connection) as capture:
        etat = client.get("/api/v1/etats/tournois")

    assert (etat.status_code, etat.content) == (204, b"")
    # La base est interrogée : en panne, la route répond 503
    assert len(capture) == 1
    assert client.post("/api/v1/etats/tournois").status_code == 405
    assert client.post("/api/v1/tournois").status_code == 405
    for reponse in (etat, client.get("/api/v1/tournois")):
        assert "no-store" in reponse.headers["Cache-Control"]


def monde() -> None:
    """Un témoin par filtre, du plus proche au plus lointain."""
    tekken = creer_jeu(slug="tekken")
    fc = creer_jeu(slug="fc")
    creer_jeu(slug="eteint", actif=False)
    salle = creer_lieu(slug="salle", nom="Salle Étoile", ville="Parakou", departement="borgou")
    creer_lieu(slug="ailleurs")
    club = creer_communaute(slug="club")
    tournoi("2026-10-10", slug="simple", jeux=[tekken], departement="zou")
    tournoi("2026-10-11", slug="rattache", jeux=[fc], lieu_accueil=salle)
    tournoi("2026-10-12", slug="distant", jeux=[tekken, fc], en_ligne=True, officiel=False, categorie="feminin")
    tournoi("2026-10-13", slug="club", jeux=[fc], communaute=club, homologue=True, categorie="jeunes")
    tournoi("2026-10-05", slug="joue", jeux=[fc], statut=Tournoi.Statut.EN_COURS, categorie="veterans")
    tournoi("2026-09-01", slug="fini", jeux=[tekken], statut=Tournoi.Statut.TERMINE)
    tournoi("2026-10-14", slug="annule", jeux=[tekken], statut=Tournoi.Statut.ANNULE)
    tournoi("2026-10-15", slug="brouillon", jeux=[tekken], statut=Tournoi.Statut.BROUILLON)


DEFAUT = ["joue", "simple", "rattache", "distant", "club"]


@pytest.mark.parametrize(
    ("parametres", "attendus"),
    [
        ({"jeu": "tekken"}, ["simple", "distant"]),
        ({"jeu": "fc"}, ["joue", "rattache", "distant", "club"]),
        ({"statut": "a-venir"}, ["simple", "rattache", "distant", "club"]),
        ({"statut": "en-cours"}, ["joue"]),
        ({"statut": "termine"}, ["fini"]),
        ({"statut": "annule"}, ["annule"]),
        ({"statut": "brouillon"}, DEFAUT),
        ({"statut": "inscriptions-ouvertes"}, DEFAUT),
        ({"statut": "x"}, DEFAUT),
        ({"label": "officiel"}, ["joue", "simple", "rattache"]),
        ({"label": "communautaire"}, ["distant", "club"]),
        ({"label": "homologue"}, DEFAUT),
        ({"categorie": "open"}, ["simple", "rattache"]),
        ({"categorie": "feminin"}, ["distant"]),
        ({"categorie": "jeunes"}, ["club"]),
        ({"categorie": "veterans"}, ["joue"]),
        ({"categorie": "x"}, DEFAUT),
        ({"departement": "borgou"}, ["rattache"]),
        ({"departement": "zou"}, ["simple"]),
        ({"departement": "en-ligne"}, ["distant"]),
        ({"departement": "x"}, DEFAUT),
        ({"lieu": "salle"}, ["rattache"]),
        ({"lieu": "ailleurs"}, []),
        ({"communaute": "club"}, ["club"]),
    ],
)
def test_filtre_seul(client: Client, parametres: dict[str, str], attendus: list[str]) -> None:
    monde()

    reponse = lire(client, **parametres)

    assert (slugs(reponse), reponse["total"], reponse["base"]) == (attendus, len(attendus), 6)


@pytest.mark.parametrize(
    ("jeux", "attendus"),
    [
        (["tekken", "fc"], ["joue", "simple", "rattache", "distant", "club"]),
        (["tekken", "inconnu"], ["simple", "distant"]),
        (["inconnu", "autre"], DEFAUT),
        (["eteint"], DEFAUT),
    ],
)
def test_jeu_repetable(client: Client, jeux: list[str], attendus: list[str]) -> None:
    monde()

    assert slugs(lire(client, jeu=jeux)) == attendus


def test_jeu_ne_fausse_pas_les_inscrits(client: Client) -> None:
    premier, second = creer_jeu(slug="a"), creer_jeu(slug="b")
    deux = tournoi(jeux=[premier, second])
    for epreuve, nombre in zip(deux.liaisons.all(), (2, 3), strict=True):
        for _ in range(nombre):
            creer_inscription(epreuve)

    reponse = lire(client, jeu=["a", "b"])

    assert [ligne["inscrits"] for ligne in reponse["tournois"]] == [5]


@pytest.mark.parametrize(
    ("q", "attendus"),
    [
        ("Trophée", ["francais"]),
        ("trophee", ["francais"]),
        ("WINTER", ["francais"]),
        ("fêtes", ["texte"]),
        ("village", ["texte"]),
        ("etoile", ["rattache"]),
        ("parakou", ["rattache"]),
        ("coupe etoile", ["rattache"]),
        ("coupe village", []),
        ("%", ["pourcent"]),
        ("_", ["souligne"]),
    ],
)
def test_recherche(client: Client, q: str, attendus: list[str]) -> None:
    salle = creer_lieu(nom="Salle Étoile", ville="Parakou")
    tournoi("2026-10-10", slug="francais", nom_fr="Trophée d'hiver", nom_en="Winter trophy")
    tournoi("2026-10-11", slug="texte", nom_fr="Ligue", lieu_fr="Maison des fêtes", lieu_en="Village hall")
    tournoi("2026-10-12", slug="rattache", nom_fr="Coupe", lieu_accueil=salle)
    tournoi("2026-10-13", slug="pourcent", nom_fr="100 % jeu")
    tournoi("2026-10-14", slug="souligne", nom_fr="Open_jeu")

    assert slugs(lire(client, q=q)) == attendus


def test_filtres_cumules(client: Client) -> None:
    jeu, autre = creer_jeu(slug="tekken"), creer_jeu(slug="fc")
    salle = creer_lieu(slug="salle", departement="borgou")
    club = creer_communaute(slug="club")
    valeurs: dict[str, Any] = {
        "nom_fr": "Coupe",
        "jeux": [jeu],
        "statut": Tournoi.Statut.EN_COURS,
        "officiel": False,
        "categorie": "jeunes",
        "lieu_accueil": salle,
        "communaute": club,
    }
    # Commencé avant aujourd'hui et pas fini : dans les 30 jours
    tournoi("2026-10-05", "2026-10-07", slug="survivant", **valeurs)
    # Un témoin par filtre : il ne manque que celui-là. Le département vient ici du lieu
    temoins: dict[str, dict[str, Any]] = {
        "q": {"nom_fr": "Ligue"},
        "jeu": {"jeux": [autre]},
        "statut": {"statut": Tournoi.Statut.A_VENIR},
        "label": {"officiel": True},
        "categorie": {"categorie": "open"},
        "lieu": {"lieu_accueil": creer_lieu(departement="borgou")},
        "communaute": {"communaute": None},
    }
    for nom, ecart in temoins.items():
        tournoi("2026-10-06", slug=f"sans-{nom}", **(valeurs | ecart))
    ailleurs: dict[str, Any] = {"lieu_accueil": creer_lieu()}
    tournoi("2026-10-06", slug="sans-departement", **(valeurs | ailleurs))
    tournoi("2026-12-01", slug="sans-periode", **valeurs)
    criteres = {
        "q": "coupe",
        "jeu": "tekken",
        "statut": "en-cours",
        "label": "communautaire",
        "categorie": "jeunes",
        "departement": "borgou",
        "lieu": "salle",
        "communaute": "club",
        "periode": "30-jours",
    }

    reponse = lire(client, **criteres)

    assert (slugs(reponse), reponse["total"], reponse["base"]) == (["survivant"], 1, 10)
    assert reponse["filtres"]["lieu"] == {"slug": "salle", "nom": salle.nom}
    assert reponse["filtres"]["communaute"] == {"slug": "club", "nom": club.nom}
    for nom in (*temoins, "periode"):
        # Sans le statut, la liste par défaut garde les deux ; « lieu » retiré, « departement » garde le survivant
        sans = lire(client, **{cle: valeur for cle, valeur in criteres.items() if cle != nom})
        assert f"sans-{nom}" in slugs(sans), nom
    sans_lieu = lire(client, **{c: v for c, v in criteres.items() if c not in ("departement", "lieu")})
    assert "sans-departement" in slugs(sans_lieu)


def test_lieu_ou_communaute_non_publies(client: Client) -> None:
    salle = creer_lieu(slug="salle", nom="Salle close", ville="Kandi", publie=False)
    club = creer_communaute(slug="club", publiee=False)
    tournoi("2026-10-10", slug="rattache", lieu_accueil=salle, communaute=club)
    tournoi("2026-10-11", slug="autre")

    reponse = lire(client, lieu="salle", communaute="club")

    assert slugs(reponse) == ["rattache", "autre"]
    assert (reponse["filtres"]["lieu"], reponse["filtres"]["communaute"]) == (None, None)
    assert reponse["tournois"][0]["lieu"] == "Salle close, Kandi"


PARAMETRES = (
    "q",
    "jeu",
    "statut",
    "label",
    "categorie",
    "departement",
    "periode",
    "lieu",
    "communaute",
    "tri",
    "sens",
    "page",
)


@pytest.mark.parametrize("valeur", ["\x00", "a\x00b", "x" * 300, "é/.."])
@pytest.mark.parametrize("parametre", PARAMETRES)
def test_valeurs_hostiles(client: Client, parametre: str, valeur: str) -> None:
    tournoi()

    lire(client, **{parametre: valeur})


def test_requetes_constantes_avec_filtres(client: Client) -> None:
    premier, second = creer_jeu(slug="a"), creer_jeu(slug="b")
    salle = creer_lieu(slug="salle")
    club = creer_communaute(slug="club")

    def ajouter(nombre: int) -> None:
        for _ in range(nombre):
            deux = tournoi(nom_fr="Coupe", jeux=[premier, second], lieu_accueil=salle, communaute=club)
            creer_inscription(deux.liaisons.all()[0])

    criteres = {"q": "coupe", "jeu": ["a", "b"], "lieu": "salle", "communaute": "club"}
    ajouter(1)
    reference = requetes(client, **criteres)

    ajouter(20)

    assert requetes(client, **criteres) == reference
    assert lire(client, **criteres)["total"] == 21


JOUR = timedelta(days=1)


def periodique(slug: str, debut: str, fin: str | None = None, **champs: Any) -> None:
    tournoi(debut, fin, slug=slug, **champs)


@pytest.mark.parametrize(
    ("periode", "borne"), [("30-jours", "2026-11-05"), ("3-mois", "2027-01-06"), ("saison", "2026-12-31")]
)
def test_periode_a_venir(client: Client, periode: str, borne: str) -> None:
    haut = date.fromisoformat(borne)
    periodique("commence", "2026-09-22", "2026-10-13", statut=Tournoi.Statut.EN_COURS)
    periodique("jour-meme", "2026-10-06")
    periodique("veille", "2026-10-05")
    periodique("sur-la-borne", borne)
    periodique("au-dela", (haut + JOUR).isoformat())
    # Ni son début ni sa fin ne sont dans la fenêtre
    periodique("englobe", "2026-10-01", (haut + 10 * JOUR).isoformat(), statut=Tournoi.Statut.EN_COURS)

    assert slugs(lire(client, periode=periode)) == ["commence", "englobe", "jour-meme", "sur-la-borne"]


@pytest.mark.parametrize(
    ("periode", "borne"), [("30-jours", "2026-09-06"), ("3-mois", "2026-07-06"), ("saison", "2026-01-01")]
)
def test_periode_passee(client: Client, periode: str, borne: str) -> None:
    bas = date.fromisoformat(borne)
    termine: dict[str, Any] = {"statut": Tournoi.Statut.TERMINE}
    periodique("jour-meme", "2026-10-06", **termine)
    periodique("demain", "2026-10-07", **termine)
    periodique("a-cheval", (bas - 5 * JOUR).isoformat(), (bas + JOUR).isoformat(), **termine)
    periodique("sur-la-borne", borne, **termine)
    periodique("avant", (bas - JOUR).isoformat(), **termine)
    # Ni son début ni sa fin ne sont dans la fenêtre
    periodique("englobe", (bas - 5 * JOUR).isoformat(), "2026-10-07", **termine)

    attendus = ["englobe", "jour-meme", "a-cheval", "sur-la-borne"]
    assert slugs(lire(client, periode=periode, statut="termine")) == attendus


@pytest.mark.parametrize(
    ("instant", "borne"), [("2027-05-31T12:00Z", "2027-02-28"), ("2027-01-15T12:00Z", "2026-10-15")]
)
def test_trois_mois_vers_le_passe(client: Client, maintenant: Fixer, instant: str, borne: str) -> None:
    maintenant(instant)
    termine: dict[str, Any] = {"statut": Tournoi.Statut.TERMINE}
    periodique("sur-la-borne", borne, **termine)
    periodique("avant", (date.fromisoformat(borne) - JOUR).isoformat(), **termine)

    assert slugs(lire(client, periode="3-mois", statut="termine")) == ["sur-la-borne"]


def test_periode_des_annules(client: Client) -> None:
    """Un annulé se lit vers l'avenir : fenêtre à partir d'aujourd'hui, date croissante."""
    annule: dict[str, Any] = {"statut": Tournoi.Statut.ANNULE}
    periodique("plus-tard", "2026-10-30", **annule)
    periodique("proche", "2026-10-08", **annule)
    periodique("passe", "2026-10-05", **annule)
    periodique("trop-loin", "2026-11-06", **annule)

    assert slugs(lire(client, statut="annule", periode="30-jours")) == ["proche", "plus-tard"]


def test_label_de_la_ligne(client: Client) -> None:
    tournoi("2026-10-10", slug="federal")
    tournoi("2026-10-11", slug="reconnu", homologue=True)
    tournoi("2026-10-12", slug="libre", officiel=False)

    labels = [(ligne["slug"], ligne["label"]) for ligne in lire(client)["tournois"]]

    assert labels == [("federal", "officiel"), ("reconnu", "homologue"), ("libre", "communautaire")]


@pytest.mark.parametrize(
    ("instant", "dernier"),
    [("2026-11-30T12:00Z", "2027-02-28"), ("2027-11-30T12:00Z", "2028-02-29"), ("2026-10-31T12:00Z", "2027-01-31")],
)
def test_trois_mois_fin_de_mois(client: Client, maintenant: Fixer, instant: str, dernier: str) -> None:
    maintenant(instant)
    periodique("dedans", dernier)
    periodique("dehors", (date.fromisoformat(dernier) + JOUR).isoformat())

    assert slugs(lire(client, periode="3-mois")) == ["dedans"]


@pytest.mark.parametrize(
    ("instant", "attendus"),
    [
        ("2026-12-28T12:00Z", ["decembre"]),
        # Il est déjà 2027 au Bénin : la saison a changé
        ("2026-12-31T23:30Z", ["janvier"]),
    ],
)
def test_saison_fin_decembre(client: Client, maintenant: Fixer, instant: str, attendus: list[str]) -> None:
    maintenant(instant)
    periodique("decembre", "2026-12-31")
    periodique("janvier", "2027-01-02")

    assert slugs(lire(client, periode="saison")) == attendus
    assert slugs(lire(client, periode="x")) == ["decembre", "janvier"]


def classement(statut: str = Tournoi.Statut.A_VENIR) -> None:
    """Dates, noms et inscrits se contredisent : chaque tri donne un ordre différent."""
    en_cours = Tournoi.Statut.EN_COURS if statut == Tournoi.Statut.A_VENIR else statut
    for slug, nom, debut, fin, nombre, etat in (
        ("zoo", "Zoo", "2026-10-08", "2026-10-09", 1, statut),
        ("epee", "Épée", "2026-10-08", "2026-10-12", 0, statut),
        ("arc", "arc", "2026-10-07", "2026-10-20", 2, statut),
        ("mue", "Mue", "2026-10-09", "2026-10-10", 1, en_cours),
    ):
        epreuve = creer_epreuve(
            slug=slug, nom_fr=nom, debut=date.fromisoformat(debut), fin=date.fromisoformat(fin), statut=etat
        )
        for _ in range(nombre):
            creer_inscription(epreuve)


DATE_CROISSANTE = ["mue", "arc", "zoo", "epee"]
DATE_DECROISSANTE = ["epee", "zoo", "arc", "mue"]
PARTICIPANTS = ["arc", "mue", "zoo", "epee"]
NOMS = ["arc", "epee", "mue", "zoo"]


@pytest.mark.parametrize(
    ("parametres", "attendus"),
    [
        ({}, DATE_CROISSANTE),
        ({"sens": "asc"}, DATE_CROISSANTE),
        ({"sens": "desc"}, DATE_DECROISSANTE),
        ({"tri": "x"}, DATE_CROISSANTE),
        ({"sens": "x"}, DATE_CROISSANTE),
        ({"tri": "participants"}, PARTICIPANTS),
        ({"tri": "participants", "sens": "desc"}, PARTICIPANTS),
        # Les égalités gardent le nom croissant dans les deux sens
        ({"tri": "participants", "sens": "asc"}, ["epee", "mue", "zoo", "arc"]),
        ({"tri": "nom"}, NOMS),
        ({"tri": "nom", "sens": "desc"}, NOMS[::-1]),
    ],
)
def test_tri(client: Client, parametres: dict[str, str], attendus: list[str]) -> None:
    classement()

    assert slugs(lire(client, **parametres)) == attendus


@pytest.mark.parametrize(
    ("sens", "attendus"),
    [
        ("", ["arc", "epee", "mue", "zoo"]),
        ("desc", ["arc", "epee", "mue", "zoo"]),
        ("asc", ["zoo", "mue", "epee", "arc"]),
    ],
)
def test_tri_des_termines_par_date(client: Client, sens: str, attendus: list[str]) -> None:
    classement(Tournoi.Statut.TERMINE)

    assert slugs(lire(client, statut="termine", sens=sens)) == attendus


@pytest.mark.parametrize("tri", ["", "participants", "nom"])
def test_tri_departage_par_nom_puis_slug(client: Client, tri: str) -> None:
    for slug, nom in (("b", "Coupe"), ("c", "Arène"), ("a", "coupe")):
        periodique(slug, "2026-10-08", nom_fr=nom)

    assert slugs(lire(client, tri=tri)) == ["c", "a", "b"]


def test_tri_cumule(client: Client) -> None:
    jeu = creer_jeu(slug="tekken")
    for rang in range(25):
        epreuve = creer_epreuve(
            jeux=[jeu], slug=f"t{rang:02}", nom_fr="Coupe", debut=date(2026, 10, 8), fin=date(2026, 10, 8)
        )
        for _ in range(rang % 3):
            creer_inscription(epreuve)
    periodique("autre-jeu", "2026-10-08")
    periodique("trop-tard", "2026-12-08", jeux=[jeu])
    criteres = {"tri": "participants", "jeu": "tekken", "periode": "30-jours"}

    premiere, seconde = lire(client, **criteres), lire(client, **criteres, page="2")

    assert premiere["total"] == 25
    attendus = [f"t{rang:02}" for rang in sorted(range(25), key=lambda r: (-(r % 3), r))]
    assert slugs(premiere) + slugs(seconde) == attendus
