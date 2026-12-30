from datetime import date
from typing import Any
from urllib.parse import urlencode

import pytest
from django.db import connection
from django.test import Client
from django.test.utils import CaptureQueriesContext

from apps.associations.models import Association
from apps.associations.tests.fabriques import creer_association
from apps.federation.models import Departement
from apps.images.serializers import ImageSerializer
from apps.inscriptions.tests.donnees import disputer
from apps.jeux.services import desactiver
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.tests.fabriques import creer_joueur
from apps.selections.tests.fabriques import creer_image
from apps.teams.models import Team
from apps.teams.tests.donnees import creer_retenu, passer
from apps.teams.tests.fabriques import creer_team
from apps.tournois.models import Tournoi

pytestmark = pytest.mark.django_db


def lire(client: Client, **parametres: str) -> Any:
    reponse = client.get(f"/api/v1/teams?{urlencode(parametres)}")
    assert reponse.status_code == 200
    return reponse.json()


def slugs(annuaire: Any) -> list[str]:
    return [ligne["slug"] for ligne in annuaire["teams"]]


def club() -> Association:
    return creer_association(slug="cec", sigle="CEC", nom="Cotonou Esports Club")


def test_une_base_vide(client: Client) -> None:
    annuaire = lire(client)

    filtres = annuaire.pop("filtres")
    assert annuaire == {"base": 0, "total": 0, "page": 1, "par_page": 12, "teams": []}
    assert (filtres["jeux"], filtres["villes"]) == ([], [])
    assert [d["cle"] for d in filtres["departements"]] == Departement.values


def test_une_ligne_complete_puis_nue(client: Client) -> None:
    jeu = creer_jeu(slug="tekken-8", nom="Tekken 8", code="TK8")
    logo = creer_image()
    alpha = creer_team(
        [jeu],
        nom="Alpha",
        slug="alpha",
        tag="ALP",
        ville="Porto-Novo",
        departement="oueme",
        creation=date(2023, 5, 1),
        logo=logo,
    )
    creer_team(nom="Beta", slug="beta", tag="BET")
    disputer(team=alpha, jeux=[jeu])

    annuaire = lire(client)

    cite = {"slug": "tekken-8", "nom": "Tekken 8", "code": "TK8"}
    assert annuaire["teams"] == [
        {
            "slug": "alpha",
            "nom": "Alpha",
            "tag": "ALP",
            "logo": ImageSerializer(logo).data,
            "ville": "Porto-Novo",
            "departement": {"cle": "oueme", "nom": "Ouémé"},
            "jeux": [cite],
            "membres": 0,
            "creation": "2023-05",
            "tournois": 1,
        },
        {
            "slug": "beta",
            "nom": "Beta",
            "tag": "BET",
            "logo": None,
            "ville": "Cotonou",
            "departement": {"cle": "littoral", "nom": "Littoral"},
            "jeux": [],
            "membres": 0,
            "creation": None,
            "tournois": 0,
        },
    ]
    assert annuaire["filtres"]["jeux"] == [cite]


def test_les_membres_sont_des_personnes_retenues_comprises(client: Client) -> None:
    jeu = creer_jeu()
    team = creer_team([jeu])
    double = creer_joueur()
    passer(team, double, date(2024, 1, 1))
    passer(team, double, date(2024, 1, 1), role="joueur", jeu=jeu)
    passer(team, creer_retenu("mineur"), date(2024, 1, 1))
    passer(team, creer_joueur(), date(2023, 1, 1), date(2024, 1, 1))

    [ligne] = lire(client, jeu=jeu.slug)["teams"]

    assert ligne["membres"] == 2


def test_les_pages(client: Client) -> None:
    for rang in range(13):
        creer_team(nom=f"Team {rang:02}", slug=f"t{rang:02}")

    premiere = lire(client)
    seconde = lire(client, page="2")

    assert (premiere["page"], len(premiere["teams"]), premiere["total"], premiere["base"]) == (1, 12, 13, 13)
    assert (seconde["page"], slugs(seconde)) == (2, ["t12"])
    assert lire(client, page="50") == seconde
    assert lire(client, par_page="1000") == premiere


def test_la_recherche_par_nom_ou_tag(client: Client) -> None:
    creer_team(nom="Étoiles du Zou", slug="etoiles", tag="EDZ")
    creer_team(nom="Lions", slug="lions", tag="LIO")

    assert slugs(lire(client, q="etoi")) == ["etoiles"]
    assert slugs(lire(client, q="lio")) == ["lions"]
    assert slugs(lire(client, q="edz zou")) == ["etoiles"]
    # Accent saisi qui ne peut correspondre qu'au tag
    assert slugs(lire(client, q="édz")) == ["etoiles"]
    for signe in ("%", "_", "\\", "'", '"', "％", "z" * 300):
        assert lire(client, q=signe)["total"] == 0
    assert lire(client, q="\x00")["total"] == 2


def test_une_association_non_publiee_compte_comme_non_affiliee(client: Client) -> None:
    cache = creer_association(publiee=False)
    creer_team(slug="a", nom="Ana", association=club())
    creer_team(slug="b", nom="Bio", association=cache)
    creer_team(slug="c", nom="Cadja")

    affiliees = lire(client, club="affilie")

    assert (slugs(affiliees), affiliees["total"]) == (["a"], 1)
    assert slugs(lire(client, club="non-affilie")) == ["b", "c"]
    assert slugs(lire(client)) == ["a", "b", "c"]


def test_les_filtres_seuls_puis_cumules(client: Client) -> None:
    jeu = creer_jeu(slug="tekken-8")
    creer_team([jeu], slug="a", nom="Ana", ville="Cotonou", departement="littoral", association=club())
    creer_team([jeu], slug="b", nom="Bob", ville="Porto-Novo", departement="oueme")
    creer_team(slug="c", nom="Cid", ville="Cotonou", departement="littoral")

    seuls = {
        "jeu": ("tekken-8", ["a", "b"]),
        "ville": ("Cotonou", ["a", "c"]),
        "departement": ("oueme", ["b"]),
        "club": ("affilie", ["a"]),
    }
    for nom, (valeur, attendues) in seuls.items():
        annuaire = lire(client, **{nom: valeur})
        assert (slugs(annuaire), annuaire["total"], annuaire["base"]) == (attendues, len(attendues), 3)

    assert slugs(lire(client, club="non-affilie")) == ["b", "c"]
    cumul = lire(client, jeu="tekken-8", ville="Cotonou", departement="littoral", club="affilie", q="an")
    assert slugs(cumul) == ["a"]


def test_les_valeurs_inconnues_sont_ignorees(client: Client) -> None:
    creer_team()

    for nom in ("jeu", "ville", "departement", "club", "tri", "sens", "page"):
        assert lire(client, **{nom: "x"})["total"] == 1
        assert lire(client, **{nom: "\x00"})["total"] == 1
    assert lire(client, ville="cotonou")["total"] == 1


def test_un_jeu_desactive_quitte_les_filtres(client: Client) -> None:
    jeu = creer_jeu(slug="retire")
    creer_team([jeu], slug="a")
    creer_team(slug="b")
    desactiver(jeu)

    annuaire = lire(client, jeu="retire")

    assert (annuaire["filtres"]["jeux"], annuaire["total"]) == ([], 2)


def test_les_villes_presentes_une_fois_chacune(client: Client) -> None:
    for ville in ("parakou", "Cotonou", "Cotonou", "Émaüs"):
        creer_team(ville=ville)

    assert lire(client)["filtres"]["villes"] == ["Cotonou", "Émaüs", "parakou"]


def test_le_tri_par_nom(client: Client) -> None:
    for nom, slug in [("zèbres", "z"), ("Élans", "e"), ("aigles", "a2"), ("Aigles", "a1")]:
        creer_team(nom=nom, slug=slug)

    ordre = ["a1", "a2", "e", "z"]
    assert slugs(lire(client)) == ordre
    assert slugs(lire(client, tri="nom", sens="desc")) == ordre[::-1]


def test_le_tri_par_anciennete_garde_les_dates_absentes_a_la_fin(client: Client) -> None:
    for slug, creation in [
        ("sans-b", None),
        ("recente", date(2025, 1, 1)),
        ("ancienne", date(2020, 1, 1)),
        ("sans-a", None),
        ("jumelle-b", date(2022, 1, 1)),
        ("jumelle-a", date(2022, 1, 1)),
    ]:
        creer_team(nom=slug, slug=slug, creation=creation)

    fin = ["sans-a", "sans-b"]
    assert slugs(lire(client, tri="anciennete")) == ["ancienne", "jumelle-a", "jumelle-b", "recente", *fin]
    assert slugs(lire(client, tri="anciennete", sens="desc")) == ["recente", "jumelle-a", "jumelle-b", "ancienne", *fin]


def test_la_route_est_en_lecture_seule_et_jamais_mise_en_cache(client: Client) -> None:
    assert client.post("/api/v1/teams").status_code == 405
    assert "no-store" in client.get("/api/v1/teams")["Cache-Control"]


def requetes(client: Client, **parametres: str) -> int:
    with CaptureQueriesContext(connection) as capture:
        lire(client, **parametres)
    return len(capture)


def test_le_nombre_de_requetes_ne_depend_pas_du_volume(client: Client) -> None:
    def remplir(nombre: int) -> None:
        for _ in range(nombre):
            team = creer_team([creer_jeu()], logo=creer_image())
            passer(team, creer_joueur(), date(2024, 1, 1))
            disputer(team=team)

    remplir(1)
    references = requetes(client), requetes(client, tri="tournois")
    remplir(12)

    assert (requetes(client), requetes(client, tri="tournois")) == references


def disputeuse(slug: str, tournois: int, **champs: Any) -> Team:
    valeurs: dict[str, Any] = {"slug": slug, "nom": slug} | champs
    team = creer_team(**valeurs)
    for _ in range(tournois):
        disputer(team=team)
    return team


def nombres(annuaire: Any) -> list[tuple[str, int]]:
    return [(ligne["slug"], ligne["tournois"]) for ligne in annuaire["teams"]]


def test_le_tri_par_tournois_departage_par_le_nom_dans_les_deux_sens(client: Client) -> None:
    for slug, tournois in [("zed", 2), ("bio", 1), ("cid", 0), ("ana", 1)]:
        disputeuse(slug, tournois)

    croissant = [("cid", 0), ("ana", 1), ("bio", 1), ("zed", 2)]
    assert nombres(lire(client, tri="tournois")) == croissant
    assert nombres(lire(client, tri="tournois", sens="desc")) == [("zed", 2), ("ana", 1), ("bio", 1), ("cid", 0)]


def test_le_tri_par_tournois_se_cumule_avec_les_filtres(client: Client) -> None:
    jeu = creer_jeu(slug="tekken-8")
    for slug, tournois in [("a", 1), ("b", 2), ("c", 0)]:
        disputeuse(slug, tournois, jeux=[jeu], departement="littoral")
    disputeuse("d", 3)

    annuaire = lire(client, jeu="tekken-8", departement="littoral", tri="tournois", sens="desc")

    assert (nombres(annuaire), annuaire["total"], annuaire["base"]) == ([("b", 2), ("a", 1), ("c", 0)], 3, 4)


def test_les_membres_restent_justes_avec_des_tournois(client: Client) -> None:
    team = disputeuse("titans", 3)
    passer(team, creer_joueur(), date(2024, 1, 1))
    passer(team, creer_joueur(), date(2024, 1, 1))

    for tri in ("", "tournois"):
        [ligne] = lire(client, tri=tri)["teams"]
        assert (ligne["membres"], ligne["tournois"]) == (2, 3)
    assert client.get("/api/v1/teams/titans").json()["tournois"]["nombre"] == 3


def test_les_tournois_non_montres_ne_changent_ni_nombre_ni_ordre(client: Client) -> None:
    ana = disputeuse("ana", 0)
    disputeuse("bio", 1)
    disputer(team=ana, categorie=Tournoi.Categorie.JEUNES)
    disputer(team=ana, statut=Tournoi.Statut.ANNULE)
    disputer(team=ana, statut=Tournoi.Statut.A_VENIR)

    assert nombres(lire(client, tri="tournois", sens="desc")) == [("bio", 1), ("ana", 0)]


@pytest.mark.parametrize("sens", ["", "desc"])
def test_le_tri_par_tournois_est_stable_d_une_page_a_l_autre(client: Client, sens: str) -> None:
    # Saisis dans le désordre : seul le slug peut les ranger
    for rang in (7 * saisi % 25 for saisi in range(25)):
        creer_team(nom="Ana", slug=f"ana-{rang:02}")
    disputeuse("zed", 1)

    pages = [lire(client, tri="tournois", sens=sens, page=str(page)) for page in (1, 2, 3)]
    servies = [ligne["slug"] for page in pages for ligne in page["teams"]]

    ex_aequo = [f"ana-{rang:02}" for rang in range(25)]
    assert servies == (["zed", *ex_aequo] if sens else [*ex_aequo, "zed"])
