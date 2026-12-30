"""Les participants d'un tournoi : qui est nommé, et rien qui situe les autres (spec 4a, § 6 et § 17)."""

from datetime import date
from typing import Any

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.inscriptions.models import Inscription
from apps.inscriptions.tests.donnees import rendre_montrable
from apps.inscriptions.tests.fabriques import aligner, creer_epreuve, creer_inscription
from apps.jeux.tests.fabriques import creer_jeu
from apps.jeux.tests.test_lecture_coherente import lire_pendant
from apps.joueurs.models import Joueur
from apps.joueurs.serializers import image_servie
from apps.joueurs.tests.fabriques import creer_joueur
from apps.selections.models import Selection
from apps.selections.tests.fabriques import creer_image, creer_ligne, creer_selection
from apps.teams.models import Team
from apps.teams.tests.fabriques import creer_passage, creer_team
from apps.tournois.models import Tournoi, TournoiJeu

pytestmark = pytest.mark.django_db

CLES_INTERDITES = {"id", "tete_de_serie", "etat", "origine", "inscrite_le", "titulaire", "ordre", "gamertags"}
# Ce qui ne doit paraître nulle part pour les trois joueurs retenus
RETENUS = ("CacheMineur", "CacheMasque", "CacheJeunes", "NomRetenu", "cache-", "tag-cache")


def epreuve(participants: str = "joueurs", **tournoi: Any) -> TournoiJeu:
    jeu = tournoi.pop("jeu", None) or creer_jeu(slug=f"jeu-{Tournoi.objects.count()}")
    valeurs: dict[str, Any] = {"slug": "t", "debut": date(2026, 10, 20), "fin": date(2026, 10, 21), "jeux": [jeu]}
    return creer_epreuve(participants, **(valeurs | tournoi))


def reponse(client: Client, slug: str = "t", **parametres: Any) -> Any:
    return client.get(f"/api/v1/tournois/{slug}/participants", parametres)


def lire(client: Client, slug: str = "t", **parametres: Any) -> Any:
    servie = reponse(client, slug, **parametres)
    assert servie.status_code == 200, servie.content
    return servie.json()


def joueur(pseudo: str, **champs: Any) -> Joueur:
    return creer_joueur(pseudo=pseudo, slug=pseudo.lower(), **champs)


def inscrit(cible: TournoiJeu, pseudo: str, **champs: Any) -> Inscription:
    return creer_inscription(cible, joueur=joueur(pseudo), **champs)


def team(nom: str, **champs: Any) -> Team:
    valeurs: dict[str, Any] = {"nom": nom, "slug": nom.lower(), "tag": nom[:3].upper()} | champs
    return creer_team(**valeurs)


def retenus() -> list[Joueur]:
    """Un mineur, un masqué et un joueur d'une sélection Jeunes, avec tout ce qui pourrait fuiter."""
    contact = [{"plateforme": "discord", "identifiant": "tag-cache"}]
    nom: dict[str, Any] = {"prenom": "NomRetenu", "nom": "NomRetenu", "gamertags": contact, "departement": "zou"}
    mineur = creer_joueur(pseudo="CacheMineur", slug="cache-mineur", gamertags=contact, mineur=True)
    masque = creer_joueur(pseudo="CacheMasque", slug="cache-masque", masque=True, **nom)
    jeune = creer_joueur(pseudo="CacheJeunes", slug="cache-jeunes", **nom)
    selection = creer_selection(categorie=Selection.Categorie.JEUNES, etat=Selection.Etat.BROUILLON, publiee_le=None)
    creer_ligne(selection, jeune)
    return [mineur, masque, jeune]


def team_inscrite(cible: TournoiJeu, nom: str, **champs: Any) -> Inscription:
    """Avec assez de joueurs pour être montrée."""
    tete = champs.pop("tete_de_serie", None)
    inscription = creer_inscription(cible, team=team(nom, **champs), tete_de_serie=tete)
    assert inscription.team is not None
    rendre_montrable(inscription.team, cible)
    return inscription


def cles(valeur: Any) -> set[str]:
    if isinstance(valeur, dict):
        return set(valeur) | {cle for contenu in valeur.values() for cle in cles(contenu)}
    if isinstance(valeur, list):
        return {cle for contenu in valeur for cle in cles(contenu)}
    return set()


def pseudos(servie: Any) -> list[str]:
    return [ligne["pseudo"] for ligne in servie["joueurs"]]


def test_reponse_de_joueurs(client: Client) -> None:
    cible = epreuve(jeu=creer_jeu(slug="jeu-a"))
    image = creer_image()
    alpha = joueur("Alpha", prenom="Prénom", nom="Fictif", image=image, departement="littoral")
    creer_passage(team("Titans"), alpha)
    creer_passage(team("Anciens"), alpha, sortie=date(2025, 6, 1))
    creer_inscription(cible, joueur=alpha)
    inscrit(cible, "Béta", etat="presente")
    inscrit(cible, "Retiré", etat="retiree")

    assert lire(client) == {
        "base": 2,
        "total": 2,
        "page": 1,
        "par_page": 48,
        "jeu": "jeu-a",
        "format": {"participants": "joueurs", "titulaires": None},
        "non_affiches": 0,
        "joueurs": [
            {
                "slug": "alpha",
                "pseudo": "Alpha",
                "nom": "Prénom Fictif",
                "image": image_servie(image),
                "departement": {"cle": "littoral", "nom": "Littoral"},
                "teams": [{"slug": "titans", "nom": "Titans", "tag": "TIT"}],
            },
            {"slug": "béta", "pseudo": "Béta", "nom": None, "image": None, "departement": None, "teams": []},
        ],
        "teams": [],
    }


def test_reponse_de_teams(client: Client) -> None:
    cible = epreuve("teams", jeu=creer_jeu(slug="jeu-a"))
    logo = creer_image()
    titans = team_inscrite(cible, "Titans", logo=logo, tete_de_serie=7)
    # Majeurs compris, aucun aligné n'est publié
    aligner(titans, joueur("Zéphyr", prenom="Prénom", nom="Fictif"), joueur("Milan"))
    aligner(titans, joueur("Abel"), titulaire=False)
    team_inscrite(cible, "Aigles")

    texte = reponse(client).content.decode()
    servie = lire(client)

    assert servie == {
        "base": 2,
        "total": 2,
        "page": 1,
        "par_page": 48,
        "jeu": "jeu-a",
        "format": {"participants": "teams", "titulaires": 2},
        "non_affiches": 0,
        "joueurs": [],
        "teams": [
            {"slug": "titans", "nom": "Titans", "tag": "TIT", "logo": image_servie(logo)},
            {"slug": "aigles", "nom": "Aigles", "tag": "AIG", "logo": None},
        ],
    }
    assert not cles(servie) & CLES_INTERDITES
    for aligne in ("Zéphyr", "Milan", "Abel", "Fictif", "alignes"):
        assert aligne not in texte


def test_tri_sans_accent_ni_casse_apres_les_tetes_de_serie(client: Client) -> None:
    cible = epreuve()
    for pseudo, tete in [("zoé", None), ("Émile", None), ("david", None), ("Yann", 2), ("Xavier", 1)]:
        inscrit(cible, pseudo, tete_de_serie=tete)

    servie = lire(client)

    assert pseudos(servie) == ["Xavier", "Yann", "david", "Émile", "zoé"]
    assert not cles(servie) & CLES_INTERDITES


def test_retenus_absents_et_comptes(client: Client) -> None:
    cible = epreuve()
    for rang, cache in enumerate(retenus(), 1):
        creer_inscription(cible, joueur=cache, tete_de_serie=rang)
    inscrit(cible, "Visible")

    texte = reponse(client).content.decode()
    servie = lire(client)

    for interdit in RETENUS:
        assert interdit not in texte
    assert (servie["base"], servie["total"], servie["non_affiches"]) == (4, 1, 3)
    assert pseudos(servie) == ["Visible"]


@pytest.mark.parametrize("raison", ["mineur", "masque"])
def test_la_position_d_un_retenu_ne_se_devine_pas(client: Client, raison: str) -> None:
    jeu = creer_jeu(slug="jeu-a")
    visibles = [joueur("Milan"), joueur("Nadia"), joueur("Omar")]

    def monde(slug: str, pseudo: str, tete: int) -> Any:
        cible = epreuve(slug=slug, jeu=jeu)
        creer_inscription(cible, joueur=joueur(pseudo, **{raison: True}), tete_de_serie=tete)
        for visible, numero in zip(visibles, (2, 3, None), strict=True):
            creer_inscription(cible, joueur=visible, tete_de_serie=numero)
        return lire(client, slug)

    premier = monde("premier", "Aaron", 1)
    dernier = monde("dernier", "Zorro", 9)

    assert premier == dernier


@pytest.mark.parametrize(
    ("demandee", "servie", "nombre"),
    [("", 1, 48), ("2", 2, 1), ("99", 2, 1), ("0", 1, 48), ("-1", 1, 48), ("abc", 1, 48), ("\x00", 1, 48),
     ("9" * 5000, 2, 1)],
)  # fmt: skip
def test_pagination(client: Client, demandee: str, servie: int, nombre: int) -> None:
    cible = epreuve()
    for numero in range(49):
        inscrit(cible, f"J{numero:02}")
    for _ in range(5):
        creer_inscription(cible, joueur=creer_joueur(mineur=True))

    lue = lire(client, page=demandee)

    assert (lue["page"], len(lue["joueurs"])) == (servie, nombre)
    assert (lue["total"], lue["base"], lue["non_affiches"], lue["par_page"]) == (49, 54, 5, 48)
    assert pseudos(lue) == [f"J{numero:02}" for numero in range(49)][(servie - 1) * 48 : servie * 48]


def test_les_retenus_n_ouvrent_pas_de_page(client: Client) -> None:
    cible = epreuve()
    for numero in range(48):
        inscrit(cible, f"J{numero:02}")
    creer_inscription(cible, joueur=creer_joueur(mineur=True))

    lue = lire(client, page="2")

    assert (lue["page"], len(lue["joueurs"]), lue["total"], lue["base"]) == (1, 48, 48, 49)


def test_une_team_sans_assez_de_membres_est_comptee_et_jamais_nommee(client: Client) -> None:
    """« base », « non_affiches » et « total » comptent des teams ; les alignés n'y changent rien."""
    cible = epreuve("teams")
    montree = team_inscrite(cible, "Montrée")
    cachee = creer_inscription(cible, team=team("Cachee"))
    cache_1, cache_2, cache_3 = retenus()
    assert cachee.team is not None
    creer_passage(cachee.team, joueur("Seul"), role="joueur", jeu=cible.jeu)
    creer_passage(cachee.team, cache_1, role="joueur", jeu=cible.jeu)
    aligner(cachee, cache_2, joueur("Aligne"))
    aligner(montree, cache_3, joueur("Autre"))

    texte = reponse(client).content.decode()
    servie = lire(client)

    for interdit in (*RETENUS, "Cachee", "cachee", "CAC", "Seul", "Aligne", "Autre"):
        assert interdit not in texte
    assert (servie["base"], servie["total"], servie["non_affiches"]) == (2, 1, 1)
    assert [ligne["slug"] for ligne in servie["teams"]] == ["montrée"]
    assert set(servie) == {"base", "total", "page", "par_page", "jeu", "format", "non_affiches", "joueurs", "teams"}
    assert all(set(ligne) == {"slug", "nom", "tag", "logo"} for ligne in servie["teams"])


@pytest.mark.parametrize("genre", ["joueurs", "teams"])
def test_tournoi_jeunes(client: Client, genre: str) -> None:
    cible = epreuve(genre, categorie="jeunes", jeu=creer_jeu(slug="jeu-a"))
    for pseudo in ("MajeurUn", "MajeurDeux"):
        if genre == "joueurs":
            inscrit(cible, pseudo)
        else:
            inscription = team_inscrite(cible, f"Team{pseudo}", tag=pseudo[-4:].upper())
            aligner(inscription, joueur(pseudo, prenom="NomRetenu", nom="NomRetenu"))

    texte = reponse(client).content.decode()

    assert lire(client) == {
        "base": 2,
        "total": 0,
        "page": 1,
        "par_page": 48,
        "jeu": "jeu-a",
        "format": {"participants": genre, "titulaires": None if genre == "joueurs" else 2},
        "non_affiches": 2,
        "joueurs": [],
        "teams": [],
    }
    for interdit in ("Majeur", "majeur", "NomRetenu"):
        assert interdit not in texte


@pytest.mark.parametrize("statut", ["annule", "termine", "en-cours", "inscriptions-ouvertes"])
def test_statuts_servis(client: Client, statut: str) -> None:
    inscrit(epreuve(statut=statut), "Alpha")

    assert pseudos(lire(client)) == ["Alpha"]


@pytest.mark.parametrize("slug", ["inconnu", "brouillon", "sans-jeu"])
def test_introuvable(client: Client, slug: str) -> None:
    epreuve(slug="brouillon", statut=Tournoi.Statut.BROUILLON)
    epreuve(slug="sans-jeu").delete()

    servie = reponse(client, slug)

    assert (servie.status_code, servie.json()) == (404, {"detail": "introuvable"})
    assert "no-store" in servie.headers["Cache-Control"]


def test_sans_inscription(client: Client) -> None:
    epreuve()

    servie = lire(client)

    assert (servie["base"], servie["total"], servie["page"], servie["joueurs"]) == (0, 0, 1, [])


@pytest.mark.parametrize(
    ("demande", "servi"),
    [("", "jeu-a"), ("inconnu", "jeu-a"), ("\x00", "jeu-a"), ("x" * 300, "jeu-a"), ("jeu-a", "jeu-a"),
     ("jeu-b", "jeu-b")],
)  # fmt: skip
def test_choix_du_jeu(client: Client, demande: str, servi: str) -> None:
    premiere = epreuve(jeu=creer_jeu(slug="jeu-a"))
    seconde = premiere.tournoi.liaisons.create(jeu=creer_jeu(slug="jeu-b"), ordre=2)
    inscrit(premiere, "jeu-a")
    inscrit(seconde, "jeu-b")

    lue = lire(client, jeu=demande)

    assert (lue["jeu"], pseudos(lue), lue["base"]) == (servi, [servi], 1)


def test_langue_et_methodes(client: Client) -> None:
    inscrit(epreuve(), "Alpha")

    assert lire(client, langue="en") == lire(client)
    assert reponse(client, langue="de").status_code == 400
    assert client.post("/api/v1/tournois/t/participants").status_code == 405
    assert "no-store" in reponse(client).headers["Cache-Control"]


@pytest.mark.django_db(transaction=True)
def test_instantane(client: Client) -> None:
    cible = epreuve()
    inscrit(cible, "Alpha")

    def ajouter() -> None:
        inscrit(cible, "Béta")

    servie = lire_pendant(client, "tournois/t/participants", "inscriptions_inscription", ajouter)

    assert (servie["base"], servie["total"], servie["non_affiches"]) == (1, 1, 0)
    assert pseudos(servie) == ["Alpha"]
    assert Inscription.objects.count() == 2


def requetes(client: Client, slug: str) -> int:
    with CaptureQueriesContext(connection) as capture:
        lire(client, slug)
    return len(capture)


def test_requetes_constantes_pour_des_joueurs(client: Client) -> None:
    image = creer_image()

    def peuple(slug: str, nombre: int) -> None:
        cible = epreuve(slug=slug)
        for _ in range(nombre):
            nouveau = creer_joueur(image=image, departement="zou")
            creer_passage(creer_team(), nouveau)
            creer_inscription(cible, joueur=nouveau)

    peuple("petit", 1)
    peuple("grand", 48)

    assert requetes(client, "petit") == requetes(client, "grand")


def test_requetes_constantes_pour_des_teams(client: Client) -> None:
    logo = creer_image()

    def peuple(slug: str, nombre: int) -> None:
        cible = epreuve("teams", slug=slug)
        for _ in range(nombre):
            inscription = creer_inscription(cible, team=creer_team(logo=logo))
            assert inscription.team is not None
            rendre_montrable(inscription.team, cible)
            aligner(inscription, *(creer_joueur() for _ in range(5)))

    peuple("petit", 1)
    peuple("grand", 12)

    assert requetes(client, "petit") == requetes(client, "grand")


def etat(client: Client, slug: str = "t") -> int:
    servie = client.get(f"/api/v1/etats/tournois/{slug}/participants")
    assert servie.content == b""
    assert "no-store" in servie.headers["Cache-Control"]
    return servie.status_code


@pytest.mark.parametrize(("statut", "code"), [("a-venir", 204), ("termine", 204), ("annule", 204), ("brouillon", 404)])
def test_etat_selon_le_statut(client: Client, statut: str, code: int) -> None:
    inscrit(epreuve(statut=statut), "Alpha")

    assert etat(client) == code
    assert client.post("/api/v1/etats/tournois/t/participants").status_code == 405


def test_etat_sans_inscrit(client: Client) -> None:
    cible = epreuve()
    assert (etat(client), etat(client, "inconnu")) == (404, 404)

    inscrit(cible, "Retiré", etat="retiree")
    assert etat(client) == 404

    seconde = cible.tournoi.liaisons.create(jeu=creer_jeu(), ordre=2)
    inscrit(seconde, "Présent", etat="presente")
    assert etat(client) == 204


def test_etat_d_un_tournoi_jeunes(client: Client) -> None:
    """L'onglet dit combien sont inscrits."""
    inscrit(epreuve(categorie="jeunes"), "Alpha")

    assert etat(client) == 204
