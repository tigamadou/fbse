from datetime import timedelta
from typing import Any

import pytest
from django.test import Client
from django.utils import timezone

from apps.accueil.tests.fabriques import chiffre
from apps.associations.tests.fabriques import creer_association
from apps.chiffres.models import ChiffreCle
from apps.communautes.tests.fabriques import creer_communaute, creer_lien_de_jonction
from apps.images.demo import photo_demo
from apps.jeux.services import desactiver
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.tests.fabriques import creer_joueur
from apps.lieux.tests.fabriques import creer_lieu
from apps.partenaires.tests.fabriques import creer_partenaire
from apps.teams.tests.fabriques import creer_team
from apps.tournois.models import Tournoi
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db

Statut = Tournoi.Statut
SECTIONS = ["chiffres", "tournois", "jeux", "communautes", "associations", "partenaires"]


def lire(client: Client, requete: str = "") -> Any:
    reponse = client.get(f"/api/v1/accueil{requete}")
    assert reponse.status_code == 200
    return reponse.json()


def jour(decalage: int) -> dict[str, Any]:
    debut = timezone.localdate() + timedelta(days=decalage)
    return {"debut": debut, "fin": debut + timedelta(days=1)}


def test_les_sections_vides_sont_des_listes_vides(client: Client) -> None:
    accueil = lire(client)

    assert set(accueil) == {"carrousel", "actualites", *SECTIONS}
    assert all(accueil[section] == [] for section in SECTIONS)


def test_les_chiffres_suivent_l_ordre_fixe_et_masquent_les_nuls(client: Client) -> None:
    for cle, valeur in [("matchs", 0)]:
        chiffre(ChiffreCle.Cle(cle), valeur)
    for _ in range(3):
        creer_tournoi(statut=Statut.TERMINE)
    creer_joueur()
    creer_team()
    creer_team()

    assert lire(client)["chiffres"] == [
        {"cle": "joueurs", "valeur": 1},
        {"cle": "teams", "valeur": 2},
        {"cle": "tournois", "valeur": 3},
    ]


def test_les_tournois_saisis_sont_ignores(client: Client) -> None:
    chiffre(ChiffreCle.Cle.TOURNOIS, 142)

    assert lire(client)["chiffres"] == []



def test_les_joueurs_et_les_teams_saisis_sont_ignores(client: Client) -> None:
    chiffre(ChiffreCle.Cle.JOUEURS, 4812)
    chiffre(ChiffreCle.Cle.TEAMS, 386)

    assert lire(client)["chiffres"] == []


def test_les_joueurs_affichables_et_toutes_les_teams_sont_comptes(client: Client) -> None:
    chiffre(ChiffreCle.Cle.JOUEURS, 4812)
    creer_joueur()
    creer_joueur(mineur=True)
    creer_joueur(masque=True)
    creer_team()
    creer_team()

    assert lire(client)["chiffres"] == [{"cle": "joueurs", "valeur": 1}, {"cle": "teams", "valeur": 2}]


def test_les_lieux_saisis_sont_ignores_et_les_publies_comptes(client: Client) -> None:
    chiffre(ChiffreCle.Cle.LIEUX, 57)
    assert lire(client)["chiffres"] == []

    creer_lieu()
    creer_lieu()
    creer_lieu(publie=False)

    assert lire(client)["chiffres"] == [{"cle": "lieux", "valeur": 2}]


def test_les_tournois_en_cours_passent_devant_puis_par_date(client: Client) -> None:
    creer_tournoi(slug="loin", statut=Statut.A_VENIR, **jour(20))
    creer_tournoi(slug="proche", statut=Statut.A_VENIR, **jour(2))
    creer_tournoi(slug="en-cours", statut=Statut.EN_COURS, **jour(5))

    tournois = lire(client)["tournois"]

    assert [(t["slug"], t["statut"]) for t in tournois] == [
        ("en-cours", "en-cours"),
        ("proche", "a-venir"),
        ("loin", "a-venir"),
    ]


@pytest.mark.parametrize("statut", [Statut.BROUILLON, Statut.TERMINE, Statut.ANNULE])
def test_brouillons_termines_et_annules_sont_exclus(client: Client, statut: Tournoi.Statut) -> None:
    creer_tournoi(statut=statut)

    assert lire(client)["tournois"] == []


def test_les_inscriptions_ouvertes_s_affichent_a_venir(client: Client) -> None:
    creer_tournoi(statut=Statut.INSCRIPTIONS_OUVERTES)

    assert [t["statut"] for t in lire(client)["tournois"]] == ["a-venir"]


@pytest.mark.parametrize(
    ("ouvertes", "annonce", "attendu"),
    [(2, 5, ["ouvertes", "annonce"]), (5, 2, ["annonce", "ouvertes"])],
    ids=["ouvertes d'abord", "annonce d'abord"],
)
def test_les_inscriptions_ouvertes_se_classent_par_date_parmi_les_tournois_a_venir(
    client: Client, ouvertes: int, annonce: int, attendu: list[str]
) -> None:
    tournois = [("ouvertes", Statut.INSCRIPTIONS_OUVERTES, ouvertes), ("annonce", Statut.A_VENIR, annonce)]
    # Le plus lointain est créé en premier : l'ordre de création ne donne pas le résultat
    for slug, statut, decalage in sorted(tournois, key=lambda tournoi: tournoi[2], reverse=True):
        creer_tournoi(slug=slug, statut=statut, **jour(decalage))

    assert [t["slug"] for t in lire(client)["tournois"]] == attendu


def test_six_tournois_au_plus(client: Client) -> None:
    for rang in (8, 3, 1, 6, 2, 7, 5, 4):
        creer_tournoi(slug=f"t{rang}", **jour(rang))

    assert [t["slug"] for t in lire(client)["tournois"]] == ["t1", "t2", "t3", "t4", "t5", "t6"]


def test_le_code_est_celui_du_premier_jeu_dans_l_ordre_choisi(client: Client) -> None:
    ancien = creer_jeu(code="ANC", ordre=1)
    recent = creer_jeu(code="REC", ordre=2)
    creer_tournoi(jeux=[recent, ancien])

    assert [t["code"] for t in lire(client)["tournois"]] == ["REC"]


def test_un_tournoi_sans_jeu_a_un_code_vide(client: Client) -> None:
    tournoi = creer_tournoi()
    tournoi.liaisons.all().delete()

    assert [t["code"] for t in lire(client)["tournois"]] == [""]


@pytest.mark.parametrize(
    ("lieu_en", "attendu"), [("", ("Coupe", "fr")), ("Online", ("Cup", "en"))], ids=["nom seul", "nom et lieu"]
)
def test_le_tournoi_n_est_en_anglais_que_si_nom_et_lieu_le_sont(
    client: Client, lieu_en: str, attendu: tuple[str, str]
) -> None:
    creer_tournoi(nom_fr="Coupe", nom_en="Cup", lieu_en=lieu_en)

    tournois = lire(client, "?langue=en")["tournois"]

    assert [(t["nom"], t["langue"]) for t in tournois] == [attendu]


@pytest.mark.parametrize(
    ("champs", "attendu"),
    [
        ({"lieu_accueil": True}, ("Cup", "en")),
        ({"en_ligne": True}, ("Cup", "en")),
        ({"en_ligne": True, "presentation_fr": "Texte"}, ("Coupe", "fr")),
    ],
    ids=["rattache", "en-ligne", "presentation non traduite"],
)
def test_la_langue_du_tournoi_suit_la_regle_commune(
    client: Client, champs: dict[str, Any], attendu: tuple[str, str]
) -> None:
    if "lieu_accueil" in champs:
        champs = {"lieu_accueil": creer_lieu()}
    creer_tournoi(nom_fr="Coupe", nom_en="Cup", **champs)

    [tournoi] = lire(client, "?langue=en")["tournois"]

    assert (tournoi["nom"], tournoi["langue"]) == attendu
    assert set(tournoi) == {"slug", "nom", "code", "statut", "langue", "image"}


@pytest.mark.parametrize("nombre", [0, 2, 6])
def test_seuls_les_jeux_actifs_dans_l_ordre_choisi(client: Client, nombre: int) -> None:
    for rang in range(nombre, 0, -1):
        creer_jeu(slug=f"j{rang}", ordre=rang)
    creer_jeu(actif=False)

    assert [j["slug"] for j in lire(client)["jeux"]] == [f"j{rang}" for rang in range(1, nombre + 1)]


def test_les_quatre_communautes_les_plus_nombreuses(client: Client) -> None:
    jeu = creer_jeu(nom="Tekken 8")
    creer_communaute(slug="petite", membres=1, jeu=jeu)
    creer_communaute(slug="beta", nom="Beta", membres=50, jeu=jeu)
    creer_communaute(slug="moyenne", membres=20, jeu=jeu)
    creer_communaute(slug="alpha", nom="Alpha", membres=50, jeu=jeu)
    grande = creer_communaute(
        slug="grande",
        nom="Tekken Cotonou",
        sigle="TKC",
        jeu=jeu,
        ville="Cotonou",
        membres=312,
    )
    creer_lien_de_jonction(grande, service="wa")
    creer_lien_de_jonction(grande, service="dc")
    creer_lien_de_jonction(grande, service="tg", controle_le=None)

    communautes = lire(client)["communautes"]

    assert [c["slug"] for c in communautes] == ["grande", "alpha", "beta", "moyenne"]
    assert communautes[0] == {
        "slug": "grande",
        "nom": "Tekken Cotonou",
        "sigle": "TKC",
        "jeux": ["Tekken 8"],
        "ville": "Cotonou",
        "membres": 312,
        "plateformes": ["WhatsApp", "Discord"],
        "image": None,
    }


def test_les_jeux_d_une_communaute_suivent_l_ordre_saisi(client: Client) -> None:
    premier, second = creer_jeu(nom="Premier", ordre=2), creer_jeu(nom="Second", ordre=1)
    creer_communaute(jeux=[premier, second])

    assert [c["jeux"] for c in lire(client)["communautes"]] == [["Premier", "Second"]]


def test_une_communaute_non_publiee_reste_absente(client: Client) -> None:
    creer_communaute(slug="visible", membres=1)
    creer_communaute(slug="cachee", membres=1000, publiee=False)

    assert [c["slug"] for c in lire(client)["communautes"]] == ["visible"]


def test_une_communaute_nationale_n_a_pas_de_ville(client: Client) -> None:
    creer_communaute(ville="", departement="")

    assert [c["ville"] for c in lire(client)["communautes"]] == [None]


def test_six_associations_par_ordre_alphabetique(client: Client) -> None:
    for nom in ("zeta", "Élan", "delta", "Alpha", "gamma", "béta", "Zorro"):
        creer_association(nom=nom)

    associations = lire(client)["associations"]

    assert [a["nom"] for a in associations] == ["Alpha", "béta", "delta", "Élan", "gamma", "zeta"]


def test_une_association_non_publiee_reste_absente(client: Client) -> None:
    creer_association(nom="Alpha", publiee=False)
    creer_association(nom="Zeta")

    assert [a["nom"] for a in lire(client)["associations"]] == ["Zeta"]


def test_tous_les_partenaires_dans_l_ordre_choisi_puis_par_nom(client: Client) -> None:
    # Ni l'ordre alphabétique ni l'ordre de création ne donnent le résultat, même à « ordre » égal
    for nom, ordre in [("Charlie", 2), ("Alpha", 3), ("Echo", 1), ("Bravo", 1), ("Delta", 4)]:
        creer_partenaire(nom=nom, ordre=ordre, lien=f"https://example.org/{nom}")
    for rang in range(5, 8):
        creer_partenaire(nom=f"P{rang}", ordre=rang)

    partenaires = lire(client)["partenaires"]

    assert [p["nom"] for p in partenaires] == ["Bravo", "Echo", "Charlie", "Alpha", "Delta", "P5", "P6", "P7"]
    assert partenaires[0] == {"nom": "Bravo", "lien": "https://example.org/Bravo", "image": None}


def test_un_partenaire_sans_lien_a_un_lien_vide(client: Client) -> None:
    creer_partenaire()

    assert [p["lien"] for p in lire(client)["partenaires"]] == [""]


def test_une_image_est_decrite_ou_nulle(client: Client) -> None:
    image = photo_demo(1)
    creer_jeu(ordre=1, image=image)
    creer_jeu(ordre=2)

    jeux = lire(client)["jeux"]

    assert [j["image"] for j in jeux] == [
        {
            "adresse": image.adresse,
            "largeur": image.largeur,
            "hauteur": image.hauteur,
            "partage": image.partage,
            "declinaisons": image.declinaisons,
        },
        None,
    ]


def test_l_image_d_un_tournoi_est_decrite_ou_nulle(client: Client) -> None:
    image = photo_demo(1)
    creer_tournoi(image=image, **jour(1))
    creer_tournoi(**jour(2))

    tournois = lire(client)["tournois"]

    assert [t["image"] for t in tournois] == [
        {
            "adresse": image.adresse,
            "largeur": image.largeur,
            "hauteur": image.hauteur,
            "partage": image.partage,
            "declinaisons": image.declinaisons,
        },
        None,
    ]


def test_un_jeu_desactive_quitte_les_jeux_et_garde_ses_tournois_et_communautes(client: Client) -> None:
    jeu = creer_jeu(nom="Tekken 8", code="TK8")
    creer_tournoi([jeu])
    creer_communaute(jeu=jeu)

    desactiver(jeu)

    accueil = lire(client)
    assert accueil["jeux"] == []
    assert [tournoi["code"] for tournoi in accueil["tournois"]] == ["TK8"]
    assert [communaute["jeux"] for communaute in accueil["communautes"]] == [["Tekken 8"]]
