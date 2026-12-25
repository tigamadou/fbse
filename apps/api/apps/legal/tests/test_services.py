from collections.abc import Callable
from datetime import UTC, date, datetime, timedelta
from typing import Any

import pytest
from django.db import IntegrityError, transaction
from django.utils import timezone

from apps.legal.models import Version
from apps.legal.services import VersionRefusee, enregistrer_version, supprimer
from apps.legal.tests.fabriques import article, creer_version, donnees, paragraphe

pytestmark = pytest.mark.django_db

LIEN_INTERDIT = {"type": "paragraphe", "texte": [{"texte": "ici", "lien": "javascript:alert(1)"}]}
ANGLAIS = [article(cle="objet", titre="Purpose")]
DEUX = [article("objet"), article("acces", "Accès")]


def test_enregistre_un_brouillon() -> None:
    lien = {"type": "paragraphe", "texte": [{"texte": "Voir", "gras": False, "lien": "/contact"}]}

    version = creer_version(introduction_fr="  Introduction.  ", articles_fr=[article(titre="  Objet ", corps=[lien])])

    version.refresh_from_db()
    assert (version.document, version.majeur, version.mineur, version.numero) == ("cgu", 1, 0, "1.0")
    assert version.mis_a_jour_le == date(2026, 9, 1)
    assert version.introduction_fr == "Introduction."
    assert version.articles_fr == [
        {
            "cle": "objet",
            "titre": "Objet",
            "corps": [{"type": "paragraphe", "texte": [{"texte": "Voir", "lien": "/contact"}]}],
        }
    ]
    assert (version.introduction_en, version.articles_en) == ("", [])
    assert version.provisoire
    assert not version.publiee
    assert str(version) == "cgu 1.0"


@pytest.mark.parametrize(
    "champs",
    [
        {"document": "inconnu"},
        {"numero": ""},
        {"numero": "1"},
        {"numero": "v1.0"},
        {"numero": "1.0.0"},
        {"numero": "01.0"},
        {"numero": "1.32768"},
        {"numero": "9" * 5000 + ".0"},
        {"numero": "١.0"},
        {"mis_a_jour_le": timezone.localdate() + timedelta(days=1)},
        {"introduction_fr": "   "},
        {"introduction_fr": "<b>Gras</b>"},
        {"introduction_fr": "Une\ndeux"},
        {"introduction_fr": "a" * 5001},
        {"articles_fr": []},
        {"articles_fr": "objet"},
        {"articles_fr": [article(f"a{n}") for n in range(101)]},
        {"articles_fr": [{"cle": "objet", "corps": [paragraphe()]}]},
        {"articles_fr": [article() | {"en_trop": 1}]},
        {"articles_fr": ["objet"]},
        {"articles_fr": [article("Droits")]},
        {"articles_fr": [article("vos droits")]},
        {"articles_fr": [article("é")]},
        {"articles_fr": [article("a--b")]},
        {"articles_fr": [article("a" * 81)]},
        {"articles_fr": [article() | {"cle": 3}]},
        {"articles_fr": [article(), article()]},
        {"articles_fr": [article(titre=" ")]},
        {"articles_fr": [article(titre="a" * 161)]},
        {"articles_fr": [article() | {"titre": 3}]},
        {"articles_fr": [article(corps=[])]},
        {"articles_fr": [article(corps="texte")]},
        {"articles_fr": [article(corps=["texte"])]},
        {"articles_fr": [article(corps=[{"type": "intertitre", "niveau": 2, "texte": "T"}])]},
        {"articles_fr": [article(corps=[{"type": "citation", "texte": [{"texte": "a"}], "auteur": ""}])]},
        {"articles_fr": [article(corps=[{"type": "tableau", "colonnes": [], "lignes": []}])]},
        {"articles_fr": [article(corps=[{"type": "image", "image": 1}])]},
        {"articles_fr": [article(corps=[{"texte": [{"texte": "a"}]}])]},
        {"articles_fr": [article(corps=[LIEN_INTERDIT])]},
    ],
)
def test_refus(champs: dict[str, Any]) -> None:
    with pytest.raises(VersionRefusee):
        creer_version(**champs)

    assert not Version.objects.exists()


def test_le_refus_d_un_bloc_designe_l_article() -> None:
    with pytest.raises(VersionRefusee, match=r"^vos-droits : Corps \(fr\), bloc 1 : lien interdit$"):
        creer_version(articles_fr=[article("vos-droits", corps=[LIEN_INTERDIT])])


@pytest.mark.parametrize(
    "champs",
    [
        {"introduction_en": "Introduction."},
        {"articles_en": ANGLAIS},
        {"introduction_en": "Introduction.", "articles_en": [article("purpose")]},
        {"introduction_en": "Introduction.", "articles_fr": DEUX, "articles_en": DEUX[::-1]},
        {"introduction_en": "Introduction.", "articles_fr": DEUX, "articles_en": ANGLAIS},
    ],
    ids=["introduction-seule", "articles-seuls", "cle-differente", "ordre-different", "article-manquant"],
)
def test_anglais_complet_ou_absent(champs: dict[str, Any]) -> None:
    with pytest.raises(VersionRefusee, match="anglais"):
        creer_version(**champs)

    assert not Version.objects.exists()


def test_anglais_complet_accepte() -> None:
    version = creer_version(introduction_en=" Introduction. ", articles_en=ANGLAIS)

    version.refresh_from_db()
    assert version.introduction_en == "Introduction."
    assert version.articles_en == ANGLAIS


@pytest.mark.parametrize(
    ("introduction", "corrige", "refus"),
    [
        ("<b>Introduction.</b>", {}, r"^introduction_en : "),
        ("Introduction.", {"titre": " "}, r"^objet : titre \(en\) obligatoire$"),
        ("Introduction.", {"corps": [LIEN_INTERDIT]}, r"^objet : Corps \(en\), bloc 1 : lien interdit$"),
        ("Introduction.", {"corps": [{"type": "intertitre", "niveau": 2, "texte": "T"}]}, r"^objet : "),
    ],
    ids=["introduction-html", "titre-vide", "lien-interdit", "bloc-interdit"],
)
def test_anglais_controle_comme_le_francais(introduction: str, corrige: dict[str, Any], refus: str) -> None:
    anglais = [article(titre="Purpose") | corrige]

    with pytest.raises(VersionRefusee, match=refus):
        creer_version(introduction_en=introduction, articles_en=anglais)

    assert not Version.objects.exists()


def test_date_du_jour_au_fuseau_du_projet(monkeypatch: pytest.MonkeyPatch) -> None:
    # 23 h 30 UTC : déjà le 1er janvier à Porto-Novo
    monkeypatch.setattr(timezone, "now", lambda: datetime(2025, 12, 31, 23, 30, tzinfo=UTC))

    creer_version(mis_a_jour_le=date(2026, 1, 1))
    with pytest.raises(VersionRefusee, match="futur"):
        creer_version(numero="1.1", mis_a_jour_le=date(2026, 1, 2))


def test_brouillon_se_modifie_et_se_supprime() -> None:
    version = creer_version()

    modifiee = enregistrer_version(donnees(numero="2.0", introduction_fr="Autre."), version)

    assert modifiee.pk == version.pk
    assert Version.objects.values_list("majeur", "introduction_fr").get() == (2, "Autre.")

    supprimer(version)

    assert not Version.objects.exists()


def test_brouillon_disparu_refuse() -> None:
    version = creer_version()
    Version.objects.all().delete()

    with pytest.raises(VersionRefusee, match="n'existe plus"):
        enregistrer_version(donnees(), version)
    with pytest.raises(VersionRefusee, match="n'existe plus"):
        supprimer(version)

    assert not Version.objects.exists()


def test_numero_deja_pris() -> None:
    creer_version()

    with pytest.raises(VersionRefusee, match="existe déjà"):
        creer_version()
    creer_version(document="confidentialite")

    assert Version.objects.count() == 2


def publier_en_base(version: Version) -> None:
    Version.objects.filter(pk=version.pk).update(publiee=True)


def test_version_publiee_intouchable_en_base() -> None:
    version = creer_version()
    publier_en_base(version)
    avant = Version.objects.values().get()
    version.refresh_from_db()
    version.introduction_fr = "Autre."
    ecritures: list[Callable[[], object]] = [
        lambda: Version.objects.filter(pk=version.pk).update(introduction_fr="Autre."),
        lambda: Version.objects.filter(pk=version.pk).update(publiee=False),
        version.save,
        version.delete,
        Version.objects.all().delete,
    ]

    for ecriture in ecritures:
        with pytest.raises(IntegrityError, match="version publiée"), transaction.atomic():
            ecriture()

    assert Version.objects.values().get() == avant


def test_services_refusent_une_version_publiee() -> None:
    # L'objet en mémoire est périmé : « publiee » y est encore faux
    version = creer_version()
    publier_en_base(version)
    avant = Version.objects.values().get()

    with pytest.raises(VersionRefusee, match="publiée"):
        enregistrer_version(donnees(numero="2.0"), version)
    with pytest.raises(VersionRefusee, match="publiée"):
        supprimer(version)

    assert Version.objects.values().get() == avant


def test_numero_inferieur_au_publie_refuse() -> None:
    publier_en_base(creer_version(numero="1.9"))

    for numero in ("1.9", "1.8", "0.10"):
        with pytest.raises(VersionRefusee, match="supérieur"):
            creer_version(numero=numero)
    creer_version(numero="1.10")

    assert Version.objects.count() == 2


@pytest.mark.parametrize("langue", ["fr", "en"])
def test_cle_contenu_reservee(langue: str) -> None:
    # L'ancre d'un article est sa clé, et id="contenu" est déjà la cible du lien d'évitement
    champs: dict[str, Any] = {"introduction_en": "Introduction.", "articles_en": [article("contenu")]}
    if langue == "fr":
        champs = {"articles_fr": [article("contenu")]}

    with pytest.raises(VersionRefusee, match=rf"^Articles \({langue}\) : la clé « contenu » est réservée$"):
        creer_version(**champs)

    assert not Version.objects.exists()
