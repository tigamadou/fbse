from datetime import date

import pytest
from django.test import Client

from apps.joueurs import demo
from apps.joueurs.lecture import cle_de_tri
from apps.joueurs.models import Joueur
from apps.liens.models import Lien

pytestmark = pytest.mark.django_db

CHAMPS = ("pk", "pseudo", "prenom", "nom", "slug", "mineur", "masque", "image_id", "departement", "gamertags", "depuis")


def etat() -> list[object]:
    return [
        *Joueur.objects.order_by("slug").values_list(*CHAMPS),
        *Joueur.objects.order_by("slug", "jeux__ordre").values_list("slug", "jeux__jeu__slug"),
        *Lien.objects.filter(prefixe="j").order_by("cible").values_list("cible", "code"),
    ]


def test_la_demonstration_se_relance_sans_doublon() -> None:
    demo.charger()
    avant = etat()

    demo.charger()

    assert etat() == avant
    assert Joueur.objects.count() == 41
    assert Lien.objects.filter(prefixe="j").count() == 41
    assert set(Joueur.objects.filter(mineur=True).values_list("pseudo", flat=True)) == {
        "Dossou_FC",
        "Mini_Striker",
        "Kiki229",
        "Lys",
        "Sans_Age",
    }
    assert list(Joueur.objects.filter(masque=True).values_list("pseudo", flat=True)) == ["Masque_Demo"]
    assert list(Joueur.objects.exclude(image=None).values_list("pseudo", flat=True)) == ["Dossou_FC"]


def test_la_fiche_de_kpakpato(client: Client) -> None:
    demo.charger()

    joueur = Joueur.objects.get(slug="kpakpato")

    assert (joueur.departement, joueur.depuis) == ("littoral", date(2025, 3, 1))
    assert [ligne.jeu.slug for ligne in joueur.jeux.all()] == ["tekken-8", "street-fighter-6"]
    assert [(tag["plateforme"], tag["identifiant"]) for tag in joueur.gamertags] == [
        ("PlayStation", "Kpakpato_229"),
        ("Steam", "kpakpato"),
        ("Tekken ID", "4fQ2-Xk9m"),
    ]
    assert client.get("/api/v1/liens/j/kpakpato/aller").status_code == 302


@pytest.mark.parametrize(
    ("pseudo", "departement", "jeux"),
    [
        ("Hadoken229", "littoral", ["street-fighter-6", "tekken-8"]),
        ("Kéké", "littoral", ["ea-fc-27", "tekken-8"]),
        ("Double_Jeu", "borgou", ["mlbb", "tekken-8"]),
        ("Nonvidé", "", []),
    ],
)
def test_departement_et_jeux(pseudo: str, departement: str, jeux: list[str]) -> None:
    demo.charger()

    joueur = Joueur.objects.get(pseudo=pseudo)

    assert joueur.departement == departement
    assert [ligne.jeu.slug for ligne in joueur.jeux.all()] == jeux


SANS_NOM = {"Mawuena", "Dossou_FC", "Mini_Striker", "Kiki229", "Lys", "Sans_Age"}


def nom_de(pseudo: str) -> str | None:
    return Joueur.objects.get(pseudo=pseudo).nom_complet


def test_les_joueurs_affichables_ont_un_nom() -> None:
    demo.charger()

    assert Joueur.objects.exclude(nom="").count() == 35
    assert set(Joueur.objects.filter(nom="").values_list("pseudo", flat=True)) == SANS_NOM


def test_les_cas_limites_des_noms() -> None:
    demo.charger()

    assert nom_de("Kpakpato") == "Rodrigue Ahouansou"
    assert nom_de("Mawuena") is None
    assert nom_de("Ayaba") == "Marie-Bénédicte Oluwaféyisayo Houéfa Hounkpatin-Tossavi N'Tcha-Kpodjinou"
    assert nom_de("Akpovi") == nom_de("Coffi_FC") == "Romaric Houessou"
    assert nom_de("Masque_Demo") == "Gildas Vodounon"


def test_aucun_nom_ne_contient_un_pseudo() -> None:
    demo.charger()
    pseudos = [cle_de_tri(pseudo) for pseudo in Joueur.objects.values_list("pseudo", flat=True)]

    for prenom, nom in Joueur.objects.exclude(nom="").values_list("prenom", "nom"):
        for texte in (cle_de_tri(prenom), cle_de_tri(nom)):
            assert not [pseudo for pseudo in pseudos if pseudo in texte], texte
