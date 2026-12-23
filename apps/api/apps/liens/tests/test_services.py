import pytest
from django.db import IntegrityError
from pytest_django import Settings

from apps.liens import services
from apps.liens.contrat import Contenu, Texte
from apps.liens.models import Lien
from apps.liens.services import Absent, creer_lien, resoudre
from apps.liens.tests.conftest import Declarer

pytestmark = pytest.mark.django_db


def _tirages(monkeypatch: pytest.MonkeyPatch, *codes: str) -> None:
    suite = iter(codes)
    monkeypatch.setattr(services, "tirer_code", lambda: next(suite))


def test_un_code_genere_evite_les_caracteres_confus() -> None:
    lien = creer_lien("d", "open-national")

    assert set(services.ALPHABET).isdisjoint("0o1li-")
    assert len(lien.code) == services.LONGUEUR
    assert set(lien.code) <= set(services.ALPHABET)


def test_une_collision_de_tirage_donne_un_autre_code(monkeypatch: pytest.MonkeyPatch) -> None:
    creer_lien("d", "open-national", "abcd")
    _tirages(monkeypatch, "abcd", "efgh")

    assert creer_lien("d", "open-national").code == "efgh"


def test_des_collisions_sans_fin_echouent(monkeypatch: pytest.MonkeyPatch) -> None:
    creer_lien("d", "open-national", "abcd")
    _tirages(monkeypatch, *["abcd"] * services.ESSAIS)

    with pytest.raises(services.CodeDejaPris):
        creer_lien("d", "autre")


def test_un_code_choisi_est_enregistre_en_minuscules() -> None:
    assert creer_lien("d", "open-national", "Finale-2026").code == "finale-2026"


@pytest.mark.parametrize("code", ["", "a", "a" * 17, "a/b", "a b", "é2", "\u212aa", "ab\n"])
def test_un_code_invalide_est_refuse(code: str) -> None:
    with pytest.raises(services.CodeInvalide):
        creer_lien("d", "open-national", code)

    assert not Lien.objects.exists()


@pytest.mark.parametrize("cible", ["", "a" * 65])
def test_une_cible_vide_ou_trop_longue_est_refusee(cible: str) -> None:
    with pytest.raises(ValueError, match="cible"):
        creer_lien("d", cible)


@pytest.mark.parametrize("prefixe", ["z", "D", "dd", ""])
def test_un_prefixe_inconnu_est_refuse(prefixe: str) -> None:
    with pytest.raises(services.PrefixeInconnu):
        creer_lien(prefixe, "open-national")


def test_creer_deux_fois_le_meme_lien_rend_le_meme() -> None:
    premier = creer_lien("d", "open-national", "otk3")

    assert creer_lien("d", "open-national", "OTK3").pk == premier.pk
    assert Lien.objects.count() == 1


def test_un_code_pris_ne_passe_pas_a_un_autre_contenu() -> None:
    creer_lien("d", "open-national", "otk3")

    with pytest.raises(services.CodeDejaPris):
        creer_lien("d", "retire", "otk3")

    assert Lien.objects.get().cible == "open-national"


def test_une_autre_erreur_de_la_base_est_relancee(monkeypatch: pytest.MonkeyPatch) -> None:
    # Un tirage que la base refuse sans qu'aucune ligne soit en conflit
    _tirages(monkeypatch, "A!")

    with pytest.raises(IntegrityError):
        creer_lien("d", "open-national")


def test_l_ancien_code_fonctionne_apres_un_nouveau() -> None:
    creer_lien("d", "open-national", "otk3")
    creer_lien("d", "open-national", "finale")

    ancien, nouveau = resoudre("d", "otk3"), resoudre("d", "finale")

    assert not isinstance(ancien, Absent)
    assert not isinstance(nouveau, Absent)
    assert ancien[1].page == nouveau[1].page == "/demo/composants"


def test_majuscules_acceptees_a_la_lecture() -> None:
    lien = creer_lien("d", "open-national", "otk3")

    trouve = resoudre("D", "OTK3")

    assert not isinstance(trouve, Absent)
    assert trouve[0] == lien


@pytest.mark.parametrize(
    ("cible", "attendu"), [("brouillon", Absent.INTROUVABLE), ("retire", Absent.SUPPRIME), ("x", Absent.SUPPRIME)]
)
def test_les_etats(cible: str, attendu: Absent) -> None:
    creer_lien("d", cible, "otk3")

    assert resoudre("d", "otk3") == attendu


def test_le_contenu_publie_est_rendu() -> None:
    lien = creer_lien("d", "open-national", "otk3")

    assert resoudre("d", "otk3") == (
        lien,
        Contenu(
            page="/demo/composants",
            fr=Texte(titre="Open National Tekken 8 — Étape 3", surtitre="Tournoi · Tekken 8"),
            en=Texte(titre="Open National Tekken 8 — Stage 3", surtitre="Tournament · Tekken 8"),
        ),
    )


@pytest.mark.parametrize(
    ("prefixe", "code"), [("d", "zzzz"), ("z", "otk3"), ("dd", "otk3"), ("d", "a"), ("d", "\u212aa")]
)
def test_un_lien_inconnu_ou_mal_forme_est_introuvable(prefixe: str, code: str) -> None:
    creer_lien("d", "open-national", "ka")

    assert resoudre(prefixe, code) == Absent.INTROUVABLE


def test_d_est_refuse_en_production(settings: Settings) -> None:
    creer_lien("d", "open-national", "otk3")
    settings.FBSE_ENV = "production"

    with pytest.raises(services.PrefixeInterdit):
        creer_lien("d", "open-national", "autre")
    assert resoudre("d", "otk3") == Absent.INTROUVABLE


@pytest.mark.parametrize(
    "page",
    [
        "https://ailleurs.test",
        "//ailleurs.test",
        "/\\ailleurs.test",
        "javascript:alert(1)",
        "/a\r\nX: 1",
        "",
        "tournois",
    ],
)
def test_une_page_externe_n_est_jamais_rendue(declarer: Declarer, caplog: pytest.LogCaptureFixture, page: str) -> None:
    declarer("t", contenu=Contenu(page=page, fr=Texte(titre="Titre", surtitre="Sur-titre")))
    creer_lien("t", "1", "otk3")

    assert resoudre("t", "otk3") == Absent.INTROUVABLE
    assert "page non interne" in caplog.text


@pytest.mark.parametrize(
    ("page", "encodee"),
    [
        ("/équipes", "/%C3%A9quipes"),
        ("/tournois/a:b", "/tournois/a%3Ab"),
        ("/tournois?q=a+b", "/tournois?q=a%2Bb"),
        ("/tournois?jeux=a,b", "/tournois?jeux=a%2Cb"),
    ],
)
def test_un_caractere_hors_contrat_s_ecrit_encode(declarer: Declarer, page: str, encodee: str) -> None:
    texte = Texte(titre="Titre", surtitre="Sur-titre")
    creer_lien("d", "open-national", "otk3")

    declarer("d", contenu=Contenu(page=page, fr=texte))
    assert resoudre("d", "otk3") == Absent.INTROUVABLE

    declarer("d", contenu=Contenu(page=encodee, fr=texte))
    assert not isinstance(resoudre("d", "otk3"), Absent)
