import pytest
from django.test import Client

from apps.jeux.liens import code_souhaite, trouver
from apps.jeux.services import desactiver
from apps.jeux.tests.fabriques import creer_jeu
from apps.liens.contrat import Contenu, Indisponible, Texte
from apps.liens.services import Absent, creer_lien, resoudre

pytestmark = pytest.mark.django_db


@pytest.mark.parametrize("desactive", [False, True])
def test_le_lien_d_un_jeu_ouvert_mene_a_sa_page(desactive: bool, client: Client) -> None:
    jeu = creer_jeu(nom="MLBB", nom_complet="Mobile Legends: Bang Bang", slug="mlbb")
    creer_lien("g", str(jeu.pk), "tk8")
    if desactive:
        desactiver(jeu)

    resolu = resoudre("g", "tk8")

    assert not isinstance(resolu, Absent)
    assert resolu[1] == Contenu(
        page="/jeux/mlbb",
        fr=Texte(titre="Mobile Legends: Bang Bang", surtitre="Jeu"),
        en=Texte(titre="Mobile Legends: Bang Bang", surtitre="Game"),
    )
    reponse = client.get("/api/v1/liens/g/tk8/aller")
    assert reponse.status_code == 302
    assert reponse["Location"] == "/jeux/mlbb"


def test_un_jeu_jamais_ouvert_est_introuvable() -> None:
    jeu = creer_jeu(actif=False)
    creer_lien("g", str(jeu.pk), "tk8")

    assert resoudre("g", "tk8") is Absent.INTROUVABLE
    assert trouver(str(jeu.pk)) is Indisponible.NON_PUBLIE


@pytest.mark.parametrize("cible", ["abc", "999999", "1" * 30])
def test_une_cible_sans_jeu_est_supprimee(cible: str) -> None:
    assert trouver(cible) is Indisponible.SUPPRIME


@pytest.mark.parametrize(
    ("code", "souhaite"),
    [("TK8", "tk8"), ("eFB", "efb"), ("A", None), ("TK 8", None), ("\u212a8", None)],
)
def test_le_code_souhaite_est_le_code_du_jeu_en_minuscules(code: str, souhaite: str | None) -> None:
    assert code_souhaite(code) == souhaite
