from datetime import date

import pytest
from django.test import Client

from apps.joueurs import demo
from apps.joueurs.models import Joueur
from apps.liens.models import Lien

pytestmark = pytest.mark.django_db

CHAMPS = ("pk", "pseudo", "slug", "mineur", "masque", "image_id", "departement", "gamertags", "depuis")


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
