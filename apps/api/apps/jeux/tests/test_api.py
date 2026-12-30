from datetime import date, timedelta
from typing import Any

import pytest
from django.db import OperationalError, connection
from django.test import Client
from django.utils import timezone

from apps.communautes.tests.fabriques import creer_communaute
from apps.jeux.models import Jeu
from apps.jeux.services import DonneesJeu, activer, desactiver, enregistrer_jeu
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.models import JeuDuJoueur, Joueur
from apps.joueurs.tests.fabriques import creer_joueur
from apps.lieux.tests.fabriques import creer_lieu
from apps.selections.tests.fabriques import creer_image
from apps.teams.models import Team
from apps.teams.tests.fabriques import creer_passage, creer_team
from apps.textes.services import DonneesDocument, enregistrer_document, publier, retirer
from apps.textes.tests.fabriques import creer_document
from apps.tournois.models import Tournoi
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db

Statut = Tournoi.Statut
TOUS_LES_STATUTS = Tournoi.Statut.values
ROUTES = ["/api/v1/jeux", "/api/v1/jeux/tekken-8", "/api/v1/etats/jeux", "/api/v1/etats/jeux/tekken-8"]


def lire(client: Client, adresse: str) -> Any:
    reponse = client.get(f"/api/v1/{adresse}")
    assert reponse.status_code == 200
    return reponse.json()


def liste(client: Client, requete: str = "") -> list[dict[str, Any]]:
    jeux: list[dict[str, Any]] = lire(client, f"jeux{requete}")["jeux"]
    return jeux


def tekken(**champs: object) -> Jeu:
    return creer_jeu(**({"nom": "Tekken 8", "code": "TK8", "slug": "tekken-8"} | champs))


def jour(decalage: int, duree: int = 0) -> dict[str, Any]:
    debut = timezone.localdate() + timedelta(days=decalage)
    return {"debut": debut, "fin": debut + timedelta(days=duree)}


def noms(elements: list[dict[str, Any]]) -> list[str]:
    return [element["nom"] for element in elements]


# Liste


def test_une_liste_sans_jeu_est_vide(client: Client) -> None:
    assert lire(client, "jeux") == {"jeux": []}


def test_la_liste_donne_la_carte_d_un_jeu(client: Client) -> None:
    logo = creer_image()
    tekken(editeur="Bandai Namco", genre_fr="Combat", format="1v1", plateformes=["PS5", "PC"], logo=logo)

    [jeu] = liste(client)

    assert jeu.pop("logo")["adresse"] == logo.adresse
    assert jeu == {
        "slug": "tekken-8",
        "nom": "Tekken 8",
        "code": "TK8",
        "editeur": "Bandai Namco",
        "genre": "Combat",
        "langue": "fr",
        "format": "1v1",
        "plateformes": ["PS5", "PC"],
        "tournois": 0,
        "joueurs": 0,
    }


def test_la_liste_suit_l_ordre_choisi_puis_le_nom(client: Client) -> None:
    for numero in range(7):
        creer_jeu(nom=f"Jeu {6 - numero}", ordre=0 if numero < 2 else numero)

    assert noms(liste(client)) == ["Jeu 5", "Jeu 6", "Jeu 4", "Jeu 3", "Jeu 2", "Jeu 1", "Jeu 0"]


def test_la_liste_ne_montre_que_les_jeux_actifs(client: Client) -> None:
    actif = creer_jeu(nom="MLBB", nom_complet="Mobile Legends: Bang Bang")
    creer_jeu(actif=False)
    desactiver(creer_jeu())

    assert noms(liste(client)) == [actif.nom_complet]
    assert liste(client)[0]["logo"] is None


def test_seuls_les_tournois_en_cours_et_termines_sont_comptes(client: Client) -> None:
    jeu = tekken()
    for statut in TOUS_LES_STATUTS:
        creer_tournoi([jeu], statut=statut)

    assert [j["tournois"] for j in liste(client)] == [2]
    assert lire(client, "jeux/tekken-8")["chiffres"]["tournois"] == 2


def test_un_tournoi_a_deux_jeux_compte_pour_chacun(client: Client) -> None:
    premier, second = tekken(), creer_jeu(slug="autre")
    creer_tournoi([premier, second], statut=Statut.TERMINE)

    assert [j["tournois"] for j in liste(client)] == [1, 1]
    for slug in ("tekken-8", "autre"):
        fiche = lire(client, f"jeux/{slug}")
        assert (fiche["chiffres"]["tournois"], len(fiche["passes"])) == (1, 1)


# Fiche


def test_la_fiche_complete_d_un_jeu(client: Client) -> None:
    logo, banniere, image = creer_image(), creer_image(), creer_image()
    reglement = creer_document(famille="reglement-sportif", publie=True)
    jeu = activer(
        enregistrer_jeu(
            DonneesJeu(
                nom="Tekken 8",
                code="TK8",
                slug="tekken-8",
                editeur="Bandai Namco",
                genre_fr="Combat",
                presentation_fr="Jeu de combat.",
                format="1v1",
                plateformes=["PS5", "PC"],
                pegi=12,
                logo=logo,
                banniere=banniere,
                image=image,
                reglement=reglement,
            )
        )
    )
    creer_communaute(jeu=jeu, slug="tekken-cotonou", nom="Tekken Cotonou", membres=312)
    creer_tournoi([jeu], slug="passe", nom_fr="Passé", statut=Statut.TERMINE, **jour(-9, 1))
    creer_tournoi([jeu], slug="prochain", nom_fr="Prochain", lieu_fr="Parakou", statut=Statut.A_VENIR, **jour(9))

    fiche = lire(client, "jeux/tekken-8")

    assert fiche.pop("logo")["adresse"] == logo.adresse
    assert fiche.pop("banniere")["adresse"] == banniere.adresse
    assert fiche.pop("image")["partage"] == image.partage
    assert fiche == {
        "slug": "tekken-8",
        "nom": "Tekken 8",
        "code": "TK8",
        "actif": True,
        "editeur": "Bandai Namco",
        "genre": "Combat",
        "presentation": "Jeu de combat.",
        "langue": "fr",
        "format": "1v1",
        "plateformes": ["PS5", "PC"],
        "pegi": 12,
        "reglement": {
            "format": "PDF",
            "taille": reglement.taille,
            "langue_fichier": "fr",
            "adresse": reglement.adresse,
        },
        "lien": {"prefixe": "g", "code": "tk8"},
        "chiffres": {"tournois": 1, "joueurs": 0, "teams": 0, "communautes": 1},
        "teams": [],
        "a_venir": [
            {
                "slug": "prochain",
                "nom": "Prochain",
                "langue": "fr",
                "debut": jour(9)["debut"].isoformat(),
                "fin": jour(9)["fin"].isoformat(),
                "lieu": "Parakou",
                "statut": "a-venir",
            }
        ],
        "passes": [
            {
                "slug": "passe",
                "nom": "Passé",
                "langue": "fr",
                "debut": jour(-9, 1)["debut"].isoformat(),
                "fin": jour(-9, 1)["fin"].isoformat(),
            }
        ],
        "communautes": [{"slug": "tekken-cotonou", "nom": "Tekken Cotonou", "membres": 312}],
    }


def test_la_fiche_d_un_jeu_nu(client: Client) -> None:
    tekken()

    assert lire(client, "jeux/tekken-8") == {
        "slug": "tekken-8",
        "nom": "Tekken 8",
        "code": "TK8",
        "actif": True,
        "editeur": "",
        "genre": "",
        "presentation": "",
        "langue": "fr",
        "format": "",
        "plateformes": [],
        "pegi": None,
        "logo": None,
        "banniere": None,
        "image": None,
        "reglement": None,
        "lien": {"prefixe": "g", "code": ""},
        "chiffres": {"tournois": 0, "joueurs": 0, "teams": 0, "communautes": 0},
        "teams": [],
        "a_venir": [],
        "passes": [],
        "communautes": [],
    }


def test_la_fiche_d_un_jeu_desactive_reste_lisible(client: Client) -> None:
    desactiver(tekken())

    assert lire(client, "jeux/tekken-8")["actif"] is False


@pytest.mark.parametrize("slug", ["tekken-8", "inconnu"])
def test_un_jeu_jamais_active_ou_inconnu_n_a_pas_de_page(client: Client, slug: str) -> None:
    tekken(actif=False)

    reponse = client.get(f"/api/v1/jeux/{slug}")

    assert reponse.status_code == 404
    assert reponse.json() == {"detail": "introuvable"}


def test_trois_tournois_a_venir_les_tournois_en_cours_d_abord(client: Client) -> None:
    jeu = tekken()
    creer_tournoi([jeu], nom_fr="Plus loin", statut=Statut.A_VENIR, **jour(30))
    creer_tournoi([jeu], nom_fr="Bientôt", statut=Statut.A_VENIR, **jour(3))
    creer_tournoi([jeu], nom_fr="Inscriptions", statut=Statut.INSCRIPTIONS_OUVERTES, **jour(10))
    creer_tournoi([jeu], nom_fr="En cours", statut=Statut.EN_COURS, **jour(0, 1))

    a_venir = lire(client, "jeux/tekken-8")["a_venir"]

    assert noms(a_venir) == ["En cours", "Bientôt", "Inscriptions"]
    assert [tournoi["statut"] for tournoi in a_venir] == ["en-cours", "a-venir", "a-venir"]


@pytest.mark.parametrize(
    ("champs", "francais", "anglais"),
    [
        ({"lieu_accueil": True}, "Palais, Parakou", "Palais, Parakou"),
        ({"en_ligne": True}, "En ligne", "Online"),
    ],
    ids=["rattache", "en-ligne"],
)
def test_le_lieu_d_un_tournoi_annonce(client: Client, champs: dict[str, Any], francais: str, anglais: str) -> None:
    jeu = tekken()
    if "lieu_accueil" in champs:
        champs = {"lieu_accueil": creer_lieu(nom="Palais", ville="Parakou", publie=False)}
    creer_tournoi([jeu], nom_fr="Coupe", nom_en="Cup", **champs)

    [en_francais] = lire(client, "jeux/tekken-8")["a_venir"]
    [en_anglais] = lire(client, "jeux/tekken-8?langue=en")["a_venir"]

    assert (en_francais["lieu"], en_francais["langue"]) == (francais, "fr")
    assert (en_anglais["lieu"], en_anglais["langue"], en_anglais["nom"]) == (anglais, "en", "Cup")
    assert set(en_anglais) == {"slug", "nom", "langue", "debut", "fin", "lieu", "statut"}


def test_un_tournoi_a_moitie_traduit_garde_son_nom_francais(client: Client) -> None:
    jeu = tekken()
    creer_tournoi([jeu], nom_fr="Coupe", nom_en="Cup", en_ligne=True, presentation_fr="Texte")

    [annonce] = lire(client, "jeux/tekken-8?langue=en")["a_venir"]

    assert (annonce["nom"], annonce["lieu"], annonce["langue"]) == ("Coupe", "En ligne", "fr")


def test_les_quatre_derniers_tournois_termines(client: Client) -> None:
    jeu = tekken()
    for ecart in (50, 10, 40, 20, 30):
        creer_tournoi([jeu], nom_fr=f"J-{ecart}", statut=Statut.TERMINE, **jour(-ecart))

    assert noms(lire(client, "jeux/tekken-8")["passes"]) == ["J-10", "J-20", "J-30", "J-40"]


def test_ni_brouillon_ni_annule_sur_la_page(client: Client) -> None:
    jeu = tekken()
    creer_tournoi([jeu], statut=Statut.BROUILLON)
    creer_tournoi([jeu], statut=Statut.ANNULE)

    fiche = lire(client, "jeux/tekken-8")

    assert (fiche["a_venir"], fiche["passes"], fiche["chiffres"]["tournois"]) == ([], [], 0)


def test_les_trois_plus_grandes_communautes_et_le_total(client: Client) -> None:
    jeu = tekken()
    for membres in (10, 40, 20, 30):
        creer_communaute(jeu=jeu, nom=f"C{membres}", membres=membres)
    creer_communaute()

    fiche = lire(client, "jeux/tekken-8")

    assert noms(fiche["communautes"]) == ["C40", "C30", "C20"]
    assert fiche["chiffres"]["communautes"] == 4


def test_une_communaute_non_publiee_n_est_ni_listee_ni_comptee(client: Client) -> None:
    jeu = tekken()
    creer_communaute(jeu=jeu, nom="Visible", membres=1)
    creer_communaute(jeu=jeu, nom="Cachée", membres=100, publiee=False)

    fiche = lire(client, "jeux/tekken-8")

    assert noms(fiche["communautes"]) == ["Visible"]
    assert fiche["chiffres"]["communautes"] == 1


def test_une_communaute_dont_c_est_le_deuxieme_jeu_est_comptee(client: Client) -> None:
    jeu = tekken()
    creer_communaute(jeux=[creer_jeu(), jeu], nom="Deux jeux")

    fiche = lire(client, "jeux/tekken-8")

    assert noms(fiche["communautes"]) == ["Deux jeux"]
    assert fiche["chiffres"]["communautes"] == 1


def test_le_reglement_depublie_n_est_plus_servi_puis_revient(client: Client) -> None:
    reglement = creer_document(famille="reglement-sportif", publie=True)
    tekken(reglement=reglement)

    retirer(reglement)
    assert lire(client, "jeux/tekken-8")["reglement"] is None

    publier(reglement)
    assert lire(client, "jeux/tekken-8")["reglement"]["adresse"] == reglement.adresse


def test_un_reglement_change_de_famille_n_est_plus_servi(client: Client) -> None:
    reglement = creer_document(famille="reglement-sportif", publie=True)
    tekken(reglement=reglement)

    donnees = DonneesDocument(famille="statuts", titre_fr=reglement.titre_fr, adopte_le=reglement.adopte_le)
    enregistrer_document(donnees, document=reglement)

    assert lire(client, "jeux/tekken-8")["reglement"] is None


# Joueurs et teams


def inscrire(jeu: Jeu, **champs: object) -> Joueur:
    joueur = creer_joueur(**champs)
    JeuDuJoueur.objects.create(joueur=joueur, jeu=jeu, ordre=0)
    return joueur


def test_les_joueurs_d_un_jeu_en_liste_et_en_fiche(client: Client) -> None:
    jeu, autre = tekken(), creer_jeu(slug="autre", ordre=1)
    inscrire(jeu)
    inscrire(jeu)
    inscrire(autre)
    inscrire(jeu, mineur=True)
    inscrire(jeu, masque=True)

    assert [j["joueurs"] for j in liste(client)] == [2, 1]
    assert lire(client, "jeux/tekken-8")["chiffres"]["joueurs"] == 2


def test_quatre_teams_au_plus_les_plus_nombreuses_d_abord(client: Client) -> None:
    jeu = tekken()
    logo = creer_image()
    effectifs = [("zou", "Zou", 1), ("elan-2", "Élan", 2), ("elan-1", "elan", 2)]
    effectifs += [("grande", "Grande", 3), ("abo", "Abo", 1)]
    for rang, (slug, nom, nombre) in enumerate(effectifs):
        team = creer_team([jeu], slug=slug, nom=nom, tag=f"E{rang}", ville="Parakou")
        for _ in range(nombre):
            creer_passage(team)
    Team.objects.filter(slug="grande").update(logo=logo)
    creer_passage(Team.objects.get(slug="grande"), creer_joueur(mineur=True))
    creer_passage(Team.objects.get(slug="zou"), sortie=date(2025, 2, 1))
    creer_team([jeu], slug="sans-membre")
    creer_passage(creer_team([creer_jeu()], slug="autre-jeu"))

    fiche = lire(client, "jeux/tekken-8")

    assert fiche["chiffres"]["teams"] == 6
    assert [(t["slug"], t["membres"]) for t in fiche["teams"]] == [
        ("grande", 4),
        ("elan-1", 2),
        ("elan-2", 2),
        ("abo", 1),
    ]
    grande = fiche["teams"][0]
    assert grande.pop("logo")["adresse"] == logo.adresse
    assert grande == {"slug": "grande", "nom": "Grande", "tag": "E3", "ville": "Parakou", "membres": 4}
    assert fiche["teams"][1]["logo"] is None


# Langue


def test_l_anglais_est_servi_quand_il_est_complet(client: Client) -> None:
    tekken(genre_fr="Combat", genre_en="Fighting", presentation_fr="Un jeu.", presentation_en="A game.")

    [resume] = liste(client, "?langue=en")
    fiche = lire(client, "jeux/tekken-8?langue=en")

    assert (resume["genre"], resume["langue"]) == ("Fighting", "en")
    assert (fiche["genre"], fiche["presentation"], fiche["langue"]) == ("Fighting", "A game.", "en")


def test_un_genre_seul_traduit_sert_la_liste_en_anglais_et_la_fiche_en_francais(client: Client) -> None:
    tekken(genre_fr="Combat", genre_en="Fighting", presentation_fr="Un jeu.")

    [resume] = liste(client, "?langue=en")
    fiche = lire(client, "jeux/tekken-8?langue=en")

    assert (resume["genre"], resume["langue"]) == ("Fighting", "en")
    assert (fiche["genre"], fiche["presentation"], fiche["langue"]) == ("Combat", "Un jeu.", "fr")


def test_un_tournoi_a_moitie_traduit_est_servi_en_francais(client: Client) -> None:
    jeu = tekken()
    traduit = {"nom_fr": "Coupe", "nom_en": "Cup", "lieu_fr": "Ville"}
    creer_tournoi([jeu], lieu_en="Town", statut=Statut.A_VENIR, **traduit)
    creer_tournoi([jeu], statut=Statut.TERMINE, **traduit)

    fiche = lire(client, "jeux/tekken-8?langue=en")

    [a_venir], [passe] = fiche["a_venir"], fiche["passes"]
    assert (a_venir["nom"], a_venir["lieu"], a_venir["langue"]) == ("Cup", "Town", "en")
    assert (passe["nom"], passe["langue"]) == ("Coupe", "fr")


@pytest.mark.parametrize("adresse", ["jeux", "jeux/tekken-8"])
def test_une_langue_inconnue_est_refusee(client: Client, adresse: str) -> None:
    tekken()

    assert client.get(f"/api/v1/{adresse}?langue=xx").status_code == 400


# États


@pytest.mark.parametrize("desactive", [False, True])
def test_les_etats_d_un_jeu_ouvert(client: Client, desactive: bool) -> None:
    jeu = tekken()
    if desactive:
        desactiver(jeu)

    for adresse in ("etats/jeux", "etats/jeux/tekken-8"):
        reponse = client.get(f"/api/v1/{adresse}")
        assert (reponse.status_code, reponse.content) == (204, b"")


@pytest.mark.parametrize("slug", ["tekken-8", "inconnu"])
def test_l_etat_d_un_jeu_sans_page(client: Client, slug: str) -> None:
    tekken(actif=False)

    assert client.get(f"/api/v1/etats/jeux/{slug}").status_code == 404


@pytest.mark.parametrize("adresse", ["/api/v1/etats/jeux", "/api/v1/etats/jeux/tekken-8"])
def test_etat_base_en_panne(adresse: str) -> None:
    def panne(*_: object) -> None:
        raise OperationalError("base indisponible")

    with connection.execute_wrapper(panne):
        reponse = Client(raise_request_exception=False).get(adresse)

    # Le proxy du site en fait un 503
    assert reponse.status_code == 500


@pytest.mark.parametrize("adresse", ROUTES)
def test_aucune_reponse_n_est_mise_en_cache(client: Client, adresse: str) -> None:
    tekken()

    assert "no-store" in client.get(adresse)["Cache-Control"]


@pytest.mark.parametrize("adresse", ROUTES)
def test_aucune_route_d_ecriture(client: Client, adresse: str) -> None:
    tekken()

    assert client.post(adresse).status_code == 405
