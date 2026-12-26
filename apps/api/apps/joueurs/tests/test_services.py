from datetime import date, timedelta
from typing import Any

import pytest
from django.db import IntegrityError, transaction
from django.utils import timezone

from apps.jeux.models import Jeu
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.liens import PREFIXE
from apps.joueurs.models import JeuDuJoueur, Joueur
from apps.joueurs.services import DonneesJoueur, JoueurRefuse, enregistrer_joueur, motif_du_refus
from apps.joueurs.tests.concurrence import avant_insertion
from apps.joueurs.tests.fabriques import creer_joueur
from apps.liens.models import Lien

pytestmark = pytest.mark.django_db


def donnees(**champs: Any) -> DonneesJoueur:
    valeurs: dict[str, Any] = {"pseudo": "Sika", "mineur": False, "masque": False}
    return DonneesJoueur(**(valeurs | champs))


def jeux_de(joueur: Joueur) -> list[Jeu]:
    return [ligne.jeu for ligne in joueur.jeux.all()]


def test_slug_unique_et_fige() -> None:
    premier = enregistrer_joueur(donnees(pseudo="  Sèna "))
    second = enregistrer_joueur(donnees(pseudo="Sèna", mineur=True))
    troisieme = enregistrer_joueur(donnees(pseudo="Sena"))

    assert (premier.pseudo, premier.slug, second.slug, troisieme.slug) == ("Sèna", "sena", "sena-2", "sena-3")

    renomme = enregistrer_joueur(donnees(pseudo="Ayaba", mineur=True), premier)

    renomme.refresh_from_db()
    assert (renomme.pseudo, renomme.slug, renomme.mineur) == ("Ayaba", "sena", True)


def test_pseudo_sans_lettre_latine() -> None:
    assert enregistrer_joueur(donnees(pseudo="★★")).slug == "joueur"


def test_enregistrement_complet() -> None:
    premier, second = creer_jeu(ordre=1), creer_jeu(ordre=2)

    cree = enregistrer_joueur(
        donnees(
            masque=True,
            departement="zou",
            jeux=[second, premier],
            gamertags=[
                {"plateforme": " Steam ", "identifiant": " sika "},
                {"identifiant": "i" * 40, "plateforme": "p" * 30},
            ],
            depuis=date(2025, 3, 1),
        )
    )

    joueur = Joueur.objects.get(pk=cree.pk)
    assert (joueur.masque, joueur.departement, joueur.depuis) == (True, "zou", date(2025, 3, 1))
    assert jeux_de(joueur) == [second, premier]
    assert joueur.gamertags == [
        {"plateforme": "Steam", "identifiant": "sika"},
        {"plateforme": "p" * 30, "identifiant": "i" * 40},
    ]


def test_sans_date_un_joueur_est_date_du_jour() -> None:
    assert enregistrer_joueur(donnees()).depuis == timezone.localdate()


def test_la_reecriture_remplace_la_liste_des_jeux() -> None:
    premier, second = creer_jeu(), creer_jeu()
    joueur = enregistrer_joueur(donnees(jeux=[premier, second]))

    enregistrer_joueur(donnees(jeux=[second, premier]), joueur)
    assert jeux_de(joueur) == [second, premier]

    enregistrer_joueur(donnees(), joueur)
    assert jeux_de(joueur) == []


def test_un_jeu_desactive_est_accepte() -> None:
    jeu = creer_jeu(actif=False)

    assert jeux_de(enregistrer_joueur(donnees(jeux=[jeu]))) == [jeu]


def test_la_date_est_gardee_si_elle_n_est_pas_donnee() -> None:
    ancienne = timezone.localdate() - timedelta(days=40)
    joueur = creer_joueur(depuis=ancienne)

    enregistrer_joueur(donnees(), joueur)

    joueur.refresh_from_db()
    assert joueur.depuis == ancienne


def gamertag(**champs: object) -> dict[str, object]:
    return {"plateforme": "Steam", "identifiant": "sika"} | champs


@pytest.mark.parametrize(
    ("champs", "champ"),
    [
        ({"departement": "paris"}, "departement"),
        ({"gamertags": [gamertag()] * 7}, "gamertags"),
        ({"gamertags": "Steam"}, "gamertags"),
        ({"gamertags": ["Steam"]}, "gamertags"),
        ({"gamertags": [gamertag(lien="x")]}, "gamertags"),
        ({"gamertags": [{"plateforme": "Steam"}]}, "gamertags"),
        ({"gamertags": [gamertag(identifiant=229)]}, "gamertags"),
        ({"gamertags": [gamertag(plateforme="  ")]}, "gamertags"),
        ({"gamertags": [gamertag(identifiant="")]}, "gamertags"),
        ({"gamertags": [gamertag(plateforme="p" * 31)]}, "gamertags"),
        ({"gamertags": [gamertag(identifiant="i" * 41)]}, "gamertags"),
        ({"gamertags": [gamertag(identifiant="<b>sika</b>")]}, "gamertags"),
        ({"gamertags": [gamertag(plateforme="Ste\nam")]}, "gamertags"),
        ({"depuis": timezone.localdate() + timedelta(days=1)}, "depuis"),
        ({"pseudo": ""}, "pseudo"),
        ({"pseudo": "   "}, "pseudo"),
        ({"pseudo": "x" * 41}, "pseudo"),
        ({"pseudo": "<b>Sika</b>"}, "pseudo"),
        ({"pseudo": "Si\x00ka"}, "pseudo"),
    ],
)
def test_refuse(champs: dict[str, object], champ: str) -> None:
    with pytest.raises(JoueurRefuse, match=f"^{champ} : "):
        enregistrer_joueur(donnees(**champs))

    assert not Joueur.objects.exists()


def test_le_meme_jeu_deux_fois_est_refuse() -> None:
    jeu = creer_jeu()

    with pytest.raises(JoueurRefuse, match=r"^jeux : "):
        enregistrer_joueur(donnees(jeux=[jeu, jeu]))

    assert not Joueur.objects.exists()
    assert not JeuDuJoueur.objects.exists()


@pytest.mark.django_db(transaction=True)
def test_l_adresse_prise_au_meme_instant_est_un_refus() -> None:
    def concurrent() -> None:
        enregistrer_joueur(donnees())

    with avant_insertion("joueurs_joueur", concurrent), pytest.raises(JoueurRefuse, match="adresse prise"):
        enregistrer_joueur(donnees())

    assert Joueur.objects.count() == 1


def test_seule_une_contrainte_prevue_devient_un_refus() -> None:
    with pytest.raises(IntegrityError) as violation, transaction.atomic():
        creer_joueur(departement="paris")

    assert motif_du_refus(violation.value, {"joueurs_departement_connu": "refus"}) == "refus"
    with pytest.raises(IntegrityError) as relancee:
        motif_du_refus(violation.value, {"autre": "refus"})
    assert relancee.value is violation.value


@pytest.mark.parametrize(
    ("pseudo", "racine"),
    [
        # slugify allonge : « Ⅷ » devient « viii »
        ("Ⅷ" * 40, ("viii" * 13)[:50]),
        # La coupe tombe sur un tiret
        ("Ⅷ" * 12 + "a b", "viii" * 12 + "a"),
    ],
    ids=["allongee", "coupee-sur-un-tiret"],
)
def test_une_adresse_trop_longue_est_coupee_avant_son_numero(pseudo: str, racine: str) -> None:
    premier = enregistrer_joueur(donnees(pseudo=pseudo))
    second = enregistrer_joueur(donnees(pseudo=pseudo))

    assert (premier.slug, second.slug) == (racine, f"{racine}-2")


@pytest.mark.parametrize(
    ("prenom", "nom"),
    [
        ("Rodrigue", "Ahouansou"),
        ("Marie-Bénédicte Oluwaféyisayo Houéfa", "Hounkpatin-Tossavi N'Tcha-Kpodjinou"),
        ("p" * 60, "n" * 60),
    ],
    ids=["simple", "compose", "longueur-maximale"],
)
def test_le_nom_est_enregistre_sans_ses_espaces(prenom: str, nom: str) -> None:
    joueur = enregistrer_joueur(donnees(prenom=f"  {prenom} ", nom=f" {nom}  "))

    joueur.refresh_from_db()
    assert (joueur.prenom, joueur.nom) == (prenom, nom)


@pytest.mark.parametrize(
    ("champs", "message"),
    [
        ({"prenom": "p" * 61, "nom": "B"}, "prenom : 60 caractères au plus"),
        ({"prenom": "A", "nom": "n" * 61}, "nom : 60 caractères au plus"),
        ({"prenom": "<b>A</b>", "nom": "B"}, "prenom : "),
        ({"prenom": "A", "nom": "<b>B</b>"}, "nom : "),
        ({"nom": "B"}, "prenom : obligatoire avec un nom"),
        ({"prenom": "A"}, "nom : obligatoire avec un prénom"),
        ({"prenom": "  ", "nom": "B"}, "prenom : obligatoire avec un nom"),
        ({"prenom": "A", "nom": "  "}, "nom : obligatoire avec un prénom"),
        ({"mineur": True, "prenom": "A", "nom": "B"}, "nom : un joueur marqué mineur n'a ni prénom ni nom"),
    ],
)
def test_nom_refuse(champs: dict[str, object], message: str) -> None:
    with pytest.raises(JoueurRefuse, match=f"^{message}"):
        enregistrer_joueur(donnees(**champs))

    assert not Joueur.objects.exists()


def test_marquer_mineur_un_joueur_nomme_demande_de_retirer_le_nom() -> None:
    joueur = enregistrer_joueur(donnees(prenom="Rodrigue", nom="Ahouansou"))

    with pytest.raises(JoueurRefuse, match=r"^nom : un joueur marqué mineur n'a ni prénom ni nom$"):
        enregistrer_joueur(donnees(mineur=True, prenom="Rodrigue", nom="Ahouansou"), joueur)

    joueur.refresh_from_db()
    assert (joueur.mineur, joueur.prenom, joueur.nom) == (False, "Rodrigue", "Ahouansou")

    enregistrer_joueur(donnees(mineur=True, prenom="", nom=""), joueur)

    joueur.refresh_from_db()
    assert (joueur.mineur, joueur.prenom, joueur.nom) == (True, "", "")


def test_un_joueur_masque_garde_son_nom() -> None:
    joueur = enregistrer_joueur(donnees(masque=True, prenom="Gildas", nom="Vodounon"))

    joueur.refresh_from_db()
    assert joueur.nom_complet == "Gildas Vodounon"


def test_l_adresse_et_le_lien_ne_viennent_que_du_pseudo() -> None:
    joueur = enregistrer_joueur(donnees(prenom="Rodrigue", nom="Ahouansou"))

    codes = Lien.objects.filter(prefixe=PREFIXE, cible=str(joueur.pk)).values_list("code", flat=True)
    assert (joueur.slug, list(codes)) == ("sika", ["sika"])


def test_deux_joueurs_portent_le_meme_nom() -> None:
    for pseudo in ("Akpovi", "Coffi"):
        enregistrer_joueur(donnees(pseudo=pseudo, prenom="Romaric", nom="Houessou"))

    assert Joueur.objects.filter(prenom="Romaric", nom="Houessou").count() == 2
