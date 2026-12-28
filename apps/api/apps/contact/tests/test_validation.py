import pytest

from apps.contact.tests.fabriques import saisie
from apps.contact.validation import Saisie, SaisieRefusee, valider


def erreurs(**champs: object) -> dict[str, list[str]]:
    with pytest.raises(SaisieRefusee) as refus:
        valider(saisie(**champs))
    return refus.value.erreurs


def adresse_de(longueur: int) -> str:
    locale, reste = "a" * 64, longueur - 65
    etiquettes = []
    while reste > 63:
        etiquettes.append("b" * 60)
        reste -= 61
    return f"{locale}@{'.'.join([*etiquettes, 'c' * reste])}"


def test_une_saisie_valide_est_rognee_et_normalisee() -> None:
    valide = valider(
        saisie(nom="  Personne  ", courriel=" a@fbse.test ", message="  Première ligne\r\nDeuxième\rTroisième\tfin  ")
    )

    assert valide == Saisie(
        objet="general",
        nom="Personne",
        courriel="a@fbse.test",
        message="Première ligne\nDeuxième\nTroisième\tfin",
        media="",
        page_concernee="",
        langue="fr",
    )


@pytest.mark.parametrize("champ", ["objet", "nom", "courriel", "message", "accord", "langue"])
def test_un_champ_obligatoire_absent(champ: str) -> None:
    corps = saisie()
    del corps[champ]

    with pytest.raises(SaisieRefusee) as refus:
        valider(corps)

    assert refus.value.erreurs == {champ: ["obligatoire"]}
    assert erreurs(**{champ: None}) == {champ: ["obligatoire"]}


@pytest.mark.parametrize("champ", ["objet", "nom", "courriel", "message", "langue"])
def test_un_champ_obligatoire_vide(champ: str) -> None:
    assert erreurs(**{champ: "   "}) == {champ: ["obligatoire"]}


def test_un_accord_non_donne_est_obligatoire() -> None:
    assert erreurs(accord=False) == {"accord": ["obligatoire"]}


@pytest.mark.parametrize(
    ("champ", "acceptee", "refusee", "code"),
    [
        ("nom", "a" * 120, "a" * 121, "trop_long"),
        ("courriel", adresse_de(254), adresse_de(255), "trop_long"),
        ("message", "a" * 2000, "a" * 2001, "trop_long"),
        ("message", "a" * 20, "a" * 19, "trop_court"),
        ("media", "a" * 120, "a" * 121, "trop_long"),
        ("page_concernee", "a" * 300, "a" * 301, "trop_long"),
    ],
)
def test_les_bornes_de_longueur(champ: str, acceptee: str, refusee: str, code: str) -> None:
    objet = {"media": "presse", "page_concernee": "signalement"}.get(champ, "general")
    champs: dict[str, object] = {"objet": objet, "media": "Journal"}

    assert getattr(valider(saisie(**champs | {champ: acceptee})), champ) == acceptee
    assert erreurs(**champs | {champ: refusee}) == {champ: [code]}


def test_les_fins_de_ligne_crlf_comptent_pour_un() -> None:
    texte = "a\r\n" * 999 + "ab"

    assert len(valider(saisie(message=texte)).message) == 2000


@pytest.mark.parametrize(
    ("champ", "valeur"),
    [
        ("courriel", "a@b.test\r\nBcc: x@example.org"),
        ("nom", "Personne\r\nBcc: x@example.org"),
        ("nom", "Personne\u2028suite"),
        ("courriel", "a@b.test,c@d.test"),
        ("courriel", "a@b.test;c@d.test"),
        ("courriel", '"a b"@x.test'),
        ("courriel", "<a@b.test>"),
        ("courriel", "a(b)@c.test"),
        ("courriel", "a\\b@c.test"),
        ("courriel", "pas-une-adresse"),
    ],
)
def test_une_injection_d_en_tete_est_refusee(champ: str, valeur: str) -> None:
    assert erreurs(**{champ: valeur}) == {champ: ["invalide"]}


@pytest.mark.parametrize("caractere", ["\x00", "\ud800", "\x1b"])
@pytest.mark.parametrize("champ", ["nom", "message"])
def test_un_caractere_impossible_a_enregistrer_est_refuse(champ: str, caractere: str) -> None:
    assert erreurs(**{champ: f"avant{caractere}après, assez long pour passer"}) == {champ: ["invalide"]}


def test_une_partie_locale_accentuee_est_refusee() -> None:
    assert erreurs(courriel="éloïse@fbse.test") == {"courriel": ["invalide"]}


@pytest.mark.parametrize(
    ("champ", "valeur"),
    [
        ("objet", ["presse"]),
        ("objet", "inconnu"),
        ("nom", ["a"]),
        ("courriel", 12),
        ("message", {"texte": "a"}),
        ("accord", "true"),
        ("accord", 1),
        ("langue", "de"),
        ("langue", True),
    ],
)
def test_un_type_inattendu_est_refuse(champ: str, valeur: object) -> None:
    assert erreurs(**{champ: valeur}) == {champ: ["invalide"]}


def test_media_obligatoire_pour_la_presse_seulement() -> None:
    assert erreurs(objet="presse") == {"media": ["obligatoire"]}
    assert erreurs(objet="presse", media="Journal\nBcc") == {"media": ["invalide"]}
    assert valider(saisie(media="Journal")).media == ""


def test_un_champ_hors_objet_est_ignore() -> None:
    valide = valider(saisie(page_concernee="a" * 500, media=["pas", "un", "texte"]))

    assert (valide.page_concernee, valide.media) == ("", "")


def test_la_page_concernee_est_facultative() -> None:
    assert valider(saisie(objet="signalement")).page_concernee == ""


def test_un_referencement_n_a_ni_media_ni_page() -> None:
    valide = valider(saisie(objet="referencement", media="Journal", page_concernee="/communautes/x"))

    assert (valide.objet, valide.media, valide.page_concernee) == ("referencement", "", "")


def test_toutes_les_erreurs_sont_rendues_ensemble() -> None:
    with pytest.raises(SaisieRefusee) as refus:
        valider({"objet": "presse"})

    assert refus.value.erreurs == {
        champ: ["obligatoire"] for champ in ["nom", "courriel", "message", "media", "accord", "langue"]
    }


@pytest.mark.parametrize(
    "domaine",
    [
        "example.org",
        "EXAMPLE.Org",
        "exam\u00adple.org",
        "example\u200b.org",
        "\uff25xample.org",
        "example\u3002org",
    ],
)
def test_le_domaine_est_ramene_a_la_forme_envoyee(domaine: str) -> None:
    assert valider(saisie(courriel=f"Victime@{domaine}")).courriel == "Victime@example.org"


def test_un_domaine_accentue_est_encode() -> None:
    assert valider(saisie(courriel="a@exämple.org")).courriel == "a@xn--exmple-cua.org"


@pytest.mark.parametrize(
    "domaine",
    [
        "ex\u2063ample.org",  # interdit par IDNA
        "example..org",
        f"{'a' * 64}.org",
        "example.org\u3002",
        "exa\uff20mple.org",  # « @ » pleine largeur
        "faß.org",  # IDNA 2003 en ferait un autre domaine, « fass.org »
        "οδος.org",
        "localhost",
        "LOCAL\u00adHOST",
        "[127.0.0.1]",
        "[::1]",
        "127.0.0.1",
    ],
)
def test_un_domaine_qui_ne_peut_pas_recevoir_est_refuse(domaine: str) -> None:
    assert erreurs(courriel=f"victime@{domaine}") == {"courriel": ["invalide"]}


def test_la_longueur_porte_aussi_sur_la_forme_envoyee() -> None:
    adresse = f"{'a' * 64}@{'.'.join(['é' * 30] * 6)}.org"

    assert len(adresse) <= 254
    assert erreurs(courriel=adresse) == {"courriel": ["trop_long"]}


@pytest.mark.parametrize("locale", ["vic\u200btime", "vic\u00adtime", "\uff56ictime", "victime\u2063", "\u212aim"])
def test_une_partie_locale_ne_cache_aucune_variante(locale: str) -> None:
    assert erreurs(courriel=f"{locale}@example.org") == {"courriel": ["invalide"]}
