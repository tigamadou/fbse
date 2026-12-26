from datetime import timedelta
from typing import Any

import pytest
from django.test import Client
from django.utils import timezone

from apps.joueurs.models import Joueur
from apps.liens.models import Lien
from apps.selections import demo
from apps.selections.models import Echeance, Effectif, Resultat, Selection, Staff

pytestmark = pytest.mark.django_db

PUBLIEES = [
    "tekken-8-open",
    "street-fighter-6-open",
    "ea-fc-27-open",
    "ea-fc-27-jeunes",
    "clash-royale-feminin",
    "mlbb-open",
]


@pytest.fixture(autouse=True)
def demonstration() -> None:
    demo.charger()


def lire(client: Client, adresse: str) -> Any:
    reponse = client.get(f"/api/v1/{adresse}")
    assert reponse.status_code == 200
    return reponse.json()


def etat() -> list[Any]:
    modeles = (Selection, Effectif, Staff, Echeance, Resultat, Joueur)
    return [
        *(modele.objects.count() for modele in modeles),
        sorted(Lien.objects.values_list("cible", "code")),
        sorted(Selection.objects.values_list("slug", "etat", "publiee_le", "image_id")),
    ]


def test_la_demonstration_remplit_la_page(client: Client) -> None:
    page = lire(client, "selections")

    assert sorted(carte["slug"] for carte in page["selections"]) == sorted(PUBLIEES)
    assert len(page["palmares"]) == 5
    assert len(page["echeances"]) == 5
    assert "Open de préparation" not in [echeance["nom"] for echeance in page["echeances"]]
    assert client.get("/api/v1/selections/efootball-open").status_code == 404
    assert client.get("/api/v1/selections/efootball-feminin").status_code == 410


def test_tk8_ouvre_la_fiche(client: Client) -> None:
    reponse = client.get("/api/v1/liens/s/tk8/aller")
    fiche = lire(client, "selections/tekken-8-open")

    assert (reponse.status_code, reponse["Location"]) == (302, "/selections/tekken-8-open")
    assert [(ligne["selections"], ligne["rang"]) for ligne in fiche["effectif"]] == [
        (4, 1),
        (3, 2),
        (2, 3),
        (1, 4),
        (1, 5),
    ]
    assert [ligne["pseudo"] for ligne in fiche["effectif"] if ligne["capitaine"]] == ["Kpakpato"]
    assert fiche["effectif"][-1]["statut"] == "remplacant"
    assert [membre["nom"] for membre in fiche["staff"]] == ["Prénom Nom"] * 3
    assert len(fiche["methode"]["etapes"]) == 3
    assert lire(client, "selections/tekken-8-open?langue=en")["methode"]["langue"] == "en"
    assert lire(client, "selections/mlbb-open")["methode"] is None


def test_les_retenues_sont_demontrees(client: Client) -> None:
    page = lire(client, "selections")

    images = {carte["slug"]: carte["image"] for carte in page["selections"]}
    assert images["tekken-8-open"] is not None
    assert images["ea-fc-27-jeunes"] is None
    assert images["clash-royale-feminin"] is None
    assert Selection.objects.filter(slug__in=["ea-fc-27-jeunes", "clash-royale-feminin"], image=None).count() == 0
    assert [r["joueur"] for r in page["palmares"] if r["categorie"] == "jeunes"] == [None]
    assert "Zangbéto" in [r["joueur"] for r in page["palmares"]]


def test_les_echeances_restent_a_venir(client: Client) -> None:
    Echeance.objects.update(debut=timezone.localdate() - timedelta(days=400))

    demo.charger()

    assert len(lire(client, "selections")["echeances"]) == 5


def test_le_repli_sur_le_francais_est_demontre(client: Client) -> None:
    page = lire(client, "selections?langue=en")

    assert [e["nom"] for e in page["echeances"] if e["langue"] == "fr"] == ["Tournoi féminin continental"]
    assert {r["langue"] for r in page["palmares"]} == {"en"}


def test_se_relance_sans_doublon() -> None:
    avant = etat()

    demo.charger()

    assert etat() == avant


def noms(client: Client, slug: str) -> list[str | None]:
    return [ligne["nom"] for ligne in lire(client, f"selections/{slug}")["effectif"]]


def test_les_noms_des_effectifs(client: Client) -> None:
    assert noms(client, "tekken-8-open") == [
        "Arnaud Kpadonou",
        "Rodrigue Ahouansou",
        "Marie-Bénédicte Oluwaféyisayo Houéfa Hounkpatin-Tossavi N'Tcha-Kpodjinou",
        None,
        "Prisca Adjovi",
    ]
    # À cause de Lys, mineure : ses coéquipières sont nommées en base
    assert noms(client, "clash-royale-feminin") == [None] * 3
    assert noms(client, "ea-fc-27-jeunes") == [None] * 3
    assert noms(client, "ea-fc-27-open").count("Romaric Houessou") == 2
    assert Joueur.objects.get(pseudo="Reine_CR").nom_complet == "Carine Quenum"
