from datetime import date
from typing import Any
from urllib.parse import urlencode

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.federation.models import Departement
from apps.images.serializers import ImageSerializer
from apps.inscriptions.tests.donnees import disputer
from apps.jeux.models import Jeu
from apps.jeux.services import desactiver
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.models import JeuDuJoueur, Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.selections.tests.fabriques import creer_image
from apps.teams.models import Team
from apps.teams.tests.donnees import CAS, creer_retenu, passer
from apps.teams.tests.fabriques import creer_team
from apps.tournois.models import Tournoi

pytestmark = pytest.mark.django_db


def lire(client: Client, **parametres: str) -> Any:
    reponse = client.get(f"/api/v1/joueurs?{urlencode(parametres)}")
    assert reponse.status_code == 200
    return reponse.json()


def pseudos(annuaire: Any) -> list[str]:
    return [ligne["pseudo"] for ligne in annuaire["joueurs"]]


def joueur(pseudo: str, jeux: tuple[Jeu, ...] = (), **champs: object) -> Joueur:
    cree = creer_joueur(**({"pseudo": pseudo, "slug": f"j{Joueur.objects.count()}"} | champs))
    for ordre, jeu in enumerate(jeux):
        JeuDuJoueur.objects.create(joueur=cree, jeu=jeu, ordre=ordre)
    return cree


def membre(team: Team, cible: Joueur, sortie: date | None = None) -> None:
    passer(team, cible, date(2024, 1, 1), sortie)


def test_une_base_vide(client: Client) -> None:
    annuaire = lire(client)

    filtres = annuaire.pop("filtres")
    assert annuaire == {"base": 0, "total": 0, "page": 1, "par_page": 20, "joueurs": [], "lettres": []}
    assert (filtres["jeux"], filtres["teams"]) == ([], [])
    assert [d["cle"] for d in filtres["departements"]] == Departement.values
    assert filtres["departements"][0] == {"cle": "alibori", "nom": "Alibori"}


def test_une_ligne_complete(client: Client) -> None:
    jeu = creer_jeu(slug="tekken-8", nom="Tekken 8", code="TK8")
    image = creer_image()
    noms = {"prenom": "Prisca", "nom": "Adjovi"}
    sena = joueur("Sèna", (jeu,), slug="sena", image=image, departement="oueme", **noms)
    ancienne, actuelle = creer_team(), creer_team(nom="Cotonou Titans", slug="titans", tag="CTN")
    membre(ancienne, sena, date(2025, 1, 1))
    membre(actuelle, sena)
    disputer(sena, jeux=[jeu])

    annuaire = lire(client)

    cite = {"slug": "tekken-8", "nom": "Tekken 8", "code": "TK8"}
    citee = {"slug": "titans", "nom": "Cotonou Titans", "tag": "CTN"}
    assert annuaire["joueurs"] == [
        {
            "slug": "sena",
            "pseudo": "Sèna",
            "nom": "Prisca Adjovi",
            "image": ImageSerializer(image).data,
            "departement": {"cle": "oueme", "nom": "Ouémé"},
            "teams": [citee],
            "jeux": [cite],
            "tournois": 1,
        }
    ]
    assert annuaire["filtres"]["jeux"] == [cite]
    assert annuaire["filtres"]["teams"] == [citee]
    assert (annuaire["base"], annuaire["total"], annuaire["lettres"]) == (1, 1, ["S"])


def test_les_pages(client: Client) -> None:
    for rang in range(21):
        joueur(f"p{rang:02}")

    premiere = lire(client)
    seconde = lire(client, page="2")

    assert (premiere["page"], len(premiere["joueurs"]), premiere["total"], premiere["base"]) == (1, 20, 21, 21)
    assert (seconde["page"], pseudos(seconde)) == (2, ["p20"])
    assert lire(client, page="99") == seconde
    assert lire(client, par_page="1000") == premiere


def test_la_recherche_ignore_les_accents_et_la_casse(client: Client) -> None:
    joueur("Sèna")
    joueur("Sika")

    annuaire = lire(client, q="seNA")

    assert pseudos(annuaire) == ["Sèna"]
    assert (annuaire["total"], annuaire["base"]) == (1, 2)


def test_chaque_mot_doit_etre_dans_le_pseudo(client: Client) -> None:
    joueur("Le Roi Lion")
    joueur("Le Roi")

    assert pseudos(lire(client, q="lion roi")) == ["Le Roi Lion"]


@pytest.mark.parametrize(
    ("q", "trouves"),
    [
        ("%", ["a%b"]),
        ("_", ["c_d"]),
        ("\\", ["e\\f"]),
        ("'", ["g'h"]),
        ('"', ['i"j']),
        ("％", ["a%b"]),
    ],
)
def test_un_signe_se_cherche_tel_quel(client: Client, q: str, trouves: list[str]) -> None:
    for pseudo in ["a%b", "c_d", "e\\f", "g'h", 'i"j', "simple"]:
        joueur(pseudo)

    assert pseudos(lire(client, q=q)) == trouves


def test_une_recherche_aberrante_ne_provoque_pas_d_erreur(client: Client) -> None:
    joueur("simple")

    assert lire(client, q="\x00")["total"] == 1
    assert lire(client, q="z" * 300)["total"] == 0
    for nom in ("jeu", "departement", "team", "lettre", "sens", "page"):
        assert lire(client, **{nom: "\x00"})["total"] == 1


def test_l_index_par_initiale(client: Client) -> None:
    for pseudo in ["_zed", "Zou", "229Boy", "Éloi", "Ælis"]:
        joueur(pseudo)

    assert lire(client)["lettres"] == ["A", "E", "Z", "#"]
    assert pseudos(lire(client, lettre="E")) == ["Éloi"]
    assert pseudos(lire(client, lettre="A")) == ["Ælis"]
    assert sorted(pseudos(lire(client, lettre="#"))) == ["229Boy", "_zed"]
    assert lire(client, lettre="B")["total"] == 0
    for ignoree in ("e", "AB", "É", "?"):
        assert lire(client, lettre=ignoree)["total"] == 5


def test_les_filtres_se_cumulent(client: Client) -> None:
    jeu, autre = creer_jeu(slug="tekken-8"), creer_jeu(slug="autre")
    team = creer_team(slug="titans")
    cible = joueur("Sam", (jeu,), departement="zou")
    membre(team, cible)
    membre(team, joueur("Sara", (autre,), departement="mono"))
    joueur("Seb", (jeu,), departement="zou")
    membre(team, joueur("Tom", (jeu,), departement="zou"))

    seuls = {
        "jeu": ("tekken-8", ["Sam", "Seb", "Tom"]),
        "departement": ("zou", ["Sam", "Seb", "Tom"]),
        "team": ("titans", ["Sam", "Sara", "Tom"]),
        "q": ("sa", ["Sam", "Sara"]),
        "lettre": ("T", ["Tom"]),
    }
    for nom, (valeur, attendus) in seuls.items():
        annuaire = lire(client, **{nom: valeur})
        assert (pseudos(annuaire), annuaire["total"], annuaire["base"]) == (attendus, len(attendus), 4)

    cumul = lire(client, jeu="tekken-8", departement="zou", team="titans", q="a", lettre="T")
    assert (pseudos(cumul), cumul["total"], cumul["base"], cumul["lettres"]) == ([], 0, 4, ["S"])
    assert lire(client, jeu="tekken-8", departement="zou", team="titans", q="m")["lettres"] == ["S", "T"]


def test_une_valeur_inconnue_est_ignoree(client: Client) -> None:
    joueur("Sam")

    assert lire(client, jeu="x", departement="x", team="x", sens="x")["total"] == 1


def test_le_filtre_team_ne_garde_que_les_membres_actuels(client: Client) -> None:
    x, y = creer_team(slug="x"), creer_team(slug="y")
    membre(x, joueur("Reste"))
    parti = joueur("Parti")
    membre(x, parti, date(2025, 1, 1))
    membre(y, parti)

    assert pseudos(lire(client, team="x")) == ["Reste"]


def test_les_teams_proposees_ont_un_membre_affiche(client: Client) -> None:
    cachee, videe = creer_team(slug="cachee"), creer_team(slug="videe")
    for cas in CAS:
        membre(cachee, creer_retenu(cas))
    membre(videe, joueur("Parti"), date(2025, 1, 1))
    membre(creer_team(nom="zou", slug="z"), joueur("A"))
    membre(creer_team(nom="Abo", slug="a"), joueur("B"))

    annuaire = lire(client, team="cachee")

    assert [team["slug"] for team in annuaire["filtres"]["teams"]] == ["a", "z"]
    assert annuaire["total"] == annuaire["base"] == 3


def test_un_jeu_desactive_quitte_les_filtres(client: Client) -> None:
    jeu = creer_jeu(slug="retire")
    joueur("Sam", (jeu,))
    joueur("Seb")
    desactiver(jeu)

    annuaire = lire(client, jeu="retire")

    assert annuaire["filtres"]["jeux"] == []
    assert annuaire["total"] == 2
    assert [j["slug"] for j in annuaire["joueurs"][0]["jeux"]] == ["retire"]


def test_les_jeux_proposes_suivent_leur_ordre(client: Client) -> None:
    creer_jeu(slug="second", ordre=2)
    creer_jeu(slug="premier", ordre=1)

    assert [j["slug"] for j in lire(client)["filtres"]["jeux"]] == ["premier", "second"]


def test_le_tri_dans_les_deux_sens(client: Client) -> None:
    for pseudo, slug in [("Eric", "eric"), ("Zoé", "zoe"), ("émile", "emile"), ("Ana", "a2"), ("Ana", "a1")]:
        joueur(pseudo, slug=slug)

    ordre = ["a1", "a2", "emile", "eric", "zoe"]
    assert [j["slug"] for j in lire(client)["joueurs"]] == ordre
    assert [j["slug"] for j in lire(client, sens="asc")["joueurs"]] == ordre
    assert [j["slug"] for j in lire(client, sens="desc")["joueurs"]] == ordre[::-1]


def test_le_tri_est_stable_d_une_page_a_l_autre(client: Client) -> None:
    # Saisis dans le désordre : seul le slug peut les ranger
    for rang in (7 * saisi % 25 for saisi in range(25)):
        joueur("Ana", slug=f"ana-{rang:02}")

    servis = [j["slug"] for page in ("1", "2") for j in lire(client, page=page)["joueurs"]]

    assert servis == [f"ana-{rang:02}" for rang in range(25)]


def test_la_route_est_en_lecture_seule_et_jamais_mise_en_cache(client: Client) -> None:
    assert client.post("/api/v1/joueurs").status_code == 405
    assert "no-store" in client.get("/api/v1/joueurs")["Cache-Control"]


def requetes(client: Client, **parametres: str) -> int:
    with CaptureQueriesContext(connection) as capture:
        lire(client, **parametres)
    return len(capture)


def test_le_nombre_de_requetes_ne_depend_pas_du_volume(client: Client) -> None:
    def remplir(nombre: int) -> None:
        for _ in range(nombre):
            jeu = creer_jeu()
            noms = {"prenom": "Rodrigue", "nom": "Ahouansou"}
            cible = joueur("Sam", (jeu,), image=creer_image(), departement="zou", **noms)
            membre(creer_team(), cible)
            disputer(cible)

    def mesurer() -> list[int]:
        criteres: list[dict[str, str]] = [{}, {"q": "sam ahouansou"}, {"tri": "tournois"}]
        return [requetes(client, **parametres) for parametres in criteres]

    remplir(1)
    references = mesurer()
    remplir(24)

    assert mesurer() == references


def nomme(pseudo: str, prenom: str, nom: str, **champs: object) -> Joueur:
    return joueur(pseudo, (), prenom=prenom, nom=nom, **champs)


@pytest.mark.parametrize("q", ["ahouansou", "AHOUANSOU", "Rodrigue Ahou", "kpakpato rodrigue"])
def test_la_recherche_trouve_par_le_nom(client: Client, q: str) -> None:
    nomme("Kpakpato", "Rodrigue", "Ahouansou")
    joueur("Sika")

    assert pseudos(lire(client, q=q)) == ["Kpakpato"]
    assert lire(client, q="rodrigue inconnu")["joueurs"] == []


@pytest.mark.parametrize("q", ["benedicte", "houefa", "kpodjinou"])
def test_chaque_mot_se_cherche_sans_accent_dans_les_trois_champs(client: Client, q: str) -> None:
    nomme("Ayàba", "Bénédicte Houéfa", "Kpodjinou")
    joueur("Sika")

    assert pseudos(lire(client, q=f"{q} ayaba")) == ["Ayàba"]


def test_le_tri_et_les_lettres_restent_sur_le_pseudo(client: Client) -> None:
    nomme("Zed", "Yves", "Abalo")

    annuaire = lire(client, q="abalo")

    assert (pseudos(annuaire), annuaire["lettres"]) == (["Zed"], ["Z"])
    assert lire(client, lettre="A")["total"] == 0


@pytest.mark.parametrize("cas", ["masque", "jeunes"])
def test_chercher_le_nom_d_un_joueur_cache_repond_comme_un_inconnu(client: Client, cas: str) -> None:
    joueur("Sika")
    creer_retenu(cas, prenom="Gildas", nom="Vodounon")

    inconnu = client.get("/api/v1/joueurs?q=zzzz")

    for q in ("Vodounon", "Gildas", "Gildas Vodounon"):
        reponse = client.get(f"/api/v1/joueurs?{urlencode({'q': q})}")
        assert (reponse.status_code, reponse.content) == (inconnu.status_code, inconnu.content), q


def test_une_ligne_sans_nom(client: Client) -> None:
    joueur("Sika")

    assert lire(client)["joueurs"][0]["nom"] is None


def disputeur(pseudo: str, tournois: int, jeux: tuple[Jeu, ...] = (), **champs: object) -> Joueur:
    cree = joueur(pseudo, jeux, **champs)
    for _ in range(tournois):
        disputer(cree)
    return cree


def nombres(annuaire: Any) -> list[tuple[str, int]]:
    return [(ligne["pseudo"], ligne["tournois"]) for ligne in annuaire["joueurs"]]


def test_le_tri_par_tournois_departage_par_le_pseudo_dans_les_deux_sens(client: Client) -> None:
    for pseudo, tournois in [("Zed", 2), ("Bio", 1), ("Cid", 0), ("Ana", 1)]:
        disputeur(pseudo, tournois)

    croissant = [("Cid", 0), ("Ana", 1), ("Bio", 1), ("Zed", 2)]
    assert nombres(lire(client, tri="tournois")) == croissant
    assert nombres(lire(client, tri="tournois", sens="asc")) == croissant
    assert nombres(lire(client, tri="tournois", sens="desc")) == [("Zed", 2), ("Ana", 1), ("Bio", 1), ("Cid", 0)]


def test_un_tri_inconnu_garde_le_pseudo(client: Client) -> None:
    for pseudo, tournois in [("Zed", 0), ("Ana", 2)]:
        disputeur(pseudo, tournois)

    for sens in ("", "desc"):
        defaut = lire(client, sens=sens)
        for tri in ("x", "pseudo", "\x00"):
            assert lire(client, sens=sens, tri=tri) == defaut


@pytest.mark.parametrize(("lettre", "croissant"), [("K", ["Koffi", "Kim", "Kéké"]), ("#", ["_x", "229Boy"])])
def test_le_tri_par_tournois_ne_change_ni_le_total_ni_les_lettres(
    client: Client, lettre: str, croissant: list[str]
) -> None:
    for pseudo, tournois in [("Koffi", 0), ("Kéké", 2), ("Kim", 1), ("229Boy", 1), ("_x", 0), ("Zo", 3)]:
        disputeur(pseudo, tournois)
    sans = lire(client, lettre=lettre)

    for sens, attendus in (("", croissant), ("desc", croissant[::-1])):
        avec = lire(client, tri="tournois", sens=sens, lettre=lettre)
        assert pseudos(avec) == attendus
        assert (avec["total"], avec["lettres"], avec["base"]) == (sans["total"], sans["lettres"], 6)


def test_le_tri_par_tournois_se_cumule_avec_les_filtres(client: Client) -> None:
    jeu = creer_jeu(slug="tekken-8")
    team = creer_team(slug="titans")
    for pseudo, tournois in [("Sam", 1), ("Sara", 2), ("Seb", 0)]:
        membre(team, disputeur(pseudo, tournois, (jeu,), departement="zou"))
    disputeur("Sika", 3)

    annuaire = lire(client, jeu="tekken-8", departement="zou", team="titans", q="s", tri="tournois", sens="desc")

    assert (nombres(annuaire), annuaire["total"]) == ([("Sara", 2), ("Sam", 1), ("Seb", 0)], 3)


def test_les_tournois_non_montres_ne_changent_ni_nombre_ni_ordre(client: Client) -> None:
    disputeur("Ana", 0)
    bio = disputeur("Bio", 1)
    ana = Joueur.objects.get(pseudo="Ana")
    disputer(ana, categorie=Tournoi.Categorie.JEUNES)
    disputer(ana, statut=Tournoi.Statut.ANNULE)
    disputer(ana, statut=Tournoi.Statut.A_VENIR)
    disputer(bio, categorie=Tournoi.Categorie.JEUNES)

    assert nombres(lire(client, tri="tournois", sens="desc")) == [("Bio", 1), ("Ana", 0)]


def test_les_tournois_en_team_ne_comptent_ni_ne_trient(client: Client) -> None:
    disputeur("Ana", 1)
    bio = disputeur("Bio", 0)
    team = creer_team()
    for _ in range(3):
        disputer(bio, team)

    attendus = [("Ana", 1), ("Bio", 0)]
    servis = nombres(lire(client, tri="tournois", sens="desc"))
    assert [ligne for ligne in servis if ligne[0] in ("Ana", "Bio")] == attendus


def test_le_nombre_d_une_ligne_est_celui_de_la_fiche(client: Client) -> None:
    team = creer_team()
    cible = disputeur("Sam", 2, slug="sam")
    disputer(cible, team)
    disputeur("Seb", 0, slug="seb")

    for ligne in lire(client)["joueurs"]:
        fiche = client.get(f"/api/v1/joueurs/{ligne['slug']}").json()
        assert ligne["tournois"] == fiche["tournois"]["nombre"]


@pytest.mark.parametrize("sens", ["", "desc"])
def test_le_tri_par_tournois_est_stable_d_une_page_a_l_autre(client: Client, sens: str) -> None:
    # Saisis dans le désordre : seul le slug peut les ranger
    for rang in (7 * saisi % 25 for saisi in range(25)):
        joueur("Ana", slug=f"ana-{rang:02}")
    disputeur("Zed", 1, slug="zed")

    servis = [j["slug"] for page in ("1", "2") for j in lire(client, tri="tournois", sens=sens, page=page)["joueurs"]]

    ex_aequo = [f"ana-{rang:02}" for rang in range(25)]
    assert servis == (["zed", *ex_aequo] if sens else [*ex_aequo, "zed"])
