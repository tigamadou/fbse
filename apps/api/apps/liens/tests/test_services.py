import pytest
from django.db import IntegrityError
from pytest_django import Settings

from apps.liens import services
from apps.liens.contrat import Contenu, Indisponible, Texte
from apps.liens.externes import Service, normaliser
from apps.liens.liens import GROUPES
from apps.liens.models import Lien
from apps.liens.services import Absent, creer_lien, resoudre, resoudre_service
from apps.liens.tests.conftest import Declarer

pytestmark = pytest.mark.django_db

PUBLIE = Contenu(page="/tournois", fr=Texte(titre="Titre", surtitre="Sur-titre"))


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


def _avec_joindre(
    declarer: Declarer, adresse: str | None, contenu: Contenu | Indisponible = PUBLIE
) -> list[tuple[str, str]]:
    """Fournisseur « t » dont `joindre` rend `adresse` et note ses appels ; le lien t/otk3 est créé."""
    appels: list[tuple[str, str]] = []

    def joindre(cible: str, service: str) -> str | None:
        appels.append((cible, service))
        return adresse

    declarer("t", contenu=contenu, joindre=joindre)
    creer_lien("t", "1", "otk3")
    return appels


def test_le_lien_d_un_service_est_rendu_normalise(declarer: Declarer) -> None:
    _avec_joindre(declarer, "https://www.t.me/faux_groupe?x=1")

    assert resoudre_service("T", "OTK3", "TG") == (
        Lien.objects.get(),
        PUBLIE,
        Service.TELEGRAM,
        "https://t.me/faux_groupe",
    )


def test_joindre_recoit_la_cible_et_le_service_en_minuscules(declarer: Declarer) -> None:
    appels = _avec_joindre(declarer, "https://t.me/faux_groupe")

    resoudre_service("t", "otk3", "TG")

    assert appels == [("1", "tg")]


def test_l_adresse_suit_le_fournisseur(declarer: Declarer) -> None:
    adresses = iter(["https://t.me/faux_groupe", "https://t.me/autre_groupe"])
    declarer("t", contenu=PUBLIE, joindre=lambda cible, service: next(adresses))
    creer_lien("t", "1", "otk3")

    premiere, seconde = resoudre_service("t", "otk3", "tg"), resoudre_service("t", "otk3", "tg")

    assert not isinstance(premiere, Absent)
    assert not isinstance(seconde, Absent)
    assert (premiere[3], seconde[3]) == ("https://t.me/faux_groupe", "https://t.me/autre_groupe")


@pytest.mark.parametrize("service", ["zz", "w", "aller", "", "w\n"])
def test_service_introuvable(declarer: Declarer, service: str) -> None:
    appels = _avec_joindre(declarer, "https://t.me/faux_groupe")

    assert resoudre_service("t", "otk3", service) == Absent.INTROUVABLE
    assert appels == []


def test_un_fournisseur_sans_joindre_n_a_aucun_service(declarer: Declarer) -> None:
    declarer("t", contenu=PUBLIE)
    creer_lien("t", "1", "otk3")

    assert resoudre_service("t", "otk3", "tg") == Absent.INTROUVABLE


def test_sans_lien_publie_introuvable(declarer: Declarer) -> None:
    _avec_joindre(declarer, None)

    assert resoudre_service("t", "otk3", "tg") == Absent.INTROUVABLE


@pytest.mark.parametrize(
    ("contenu", "attendu"),
    [(Indisponible.NON_PUBLIE, Absent.INTROUVABLE), (Indisponible.SUPPRIME, Absent.SUPPRIME)],
)
def test_contenu_indisponible(declarer: Declarer, contenu: Indisponible, attendu: Absent) -> None:
    appels = _avec_joindre(declarer, "https://t.me/faux_groupe", contenu)

    assert resoudre_service("t", "otk3", "tg") == attendu
    assert appels == []


@pytest.mark.parametrize(
    "adresse",
    ["https://t.me/+22997000000", "https://facebook.com/l.php?u=x", "http://t.me/faux_groupe", "https://exemple.com/x"],
)
def test_une_adresse_invalide_n_est_jamais_rendue(
    declarer: Declarer, caplog: pytest.LogCaptureFixture, adresse: str
) -> None:
    _avec_joindre(declarer, adresse)

    assert resoudre_service("t", "otk3", "tg") == Absent.INTROUVABLE
    assert "adresse refusée" in caplog.text
    assert "t/otk3" in caplog.text
    for interdit in ("22997", "l.php", "exemple.com", "://"):
        assert interdit not in caplog.text


@pytest.mark.parametrize("service", ["wa", "dc"])
def test_les_groupes_de_demonstration(service: str) -> None:
    creer_lien("d", "open-national", "otk3")

    trouve = resoudre_service("d", "otk3", service)

    assert not isinstance(trouve, Absent)
    assert trouve[3] == normaliser(service, GROUPES[service])


@pytest.mark.parametrize(
    ("cible", "service", "attendu"),
    [
        ("open-national", "tg", Absent.INTROUVABLE),
        ("brouillon", "wa", Absent.INTROUVABLE),
        ("retire", "wa", Absent.SUPPRIME),
    ],
)
def test_les_services_absents_de_la_demonstration(cible: str, service: str, attendu: Absent) -> None:
    creer_lien("d", cible, "otk3")

    assert resoudre_service("d", "otk3", service) == attendu


def test_d_en_production_n_a_pas_de_service(settings: Settings) -> None:
    creer_lien("d", "open-national", "otk3")
    settings.FBSE_ENV = "production"

    assert resoudre_service("d", "otk3", "wa") == Absent.INTROUVABLE
