from typing import Any

import pytest
from pytest_django import DjangoAssertNumQueries

from apps.actualites.blocs import ArticleRefuse, BlocRefuse, est_lien_autorise, textes, valider_blocs
from apps.actualites.tests.fabriques import creer_image, paragraphe

pytestmark = pytest.mark.django_db

BLOC_VALIDE = paragraphe("Avant.")


def segments(*textes_: str) -> list[dict[str, object]]:
    return [{"texte": texte} for texte in textes_]


def tableau(colonnes: int = 2, lignes: int = 1, cellule: str = "1") -> dict[str, object]:
    return {
        "type": "tableau",
        "colonnes": [{"titre": f"C{n}", "alignement": "gauche"} for n in range(colonnes)],
        "lignes": [[cellule] * colonnes for _ in range(lignes)],
    }


def intertitre(**champs: object) -> dict[str, object]:
    return {"type": "intertitre", "niveau": 2, "texte": "Titre"} | champs


def liste(**champs: object) -> dict[str, object]:
    return {"type": "liste", "numerotee": False, "elements": [segments("un")]} | champs


def citation(**champs: object) -> dict[str, object]:
    return {"type": "citation", "texte": segments("Dit."), "auteur": ""} | champs


def image(**champs: object) -> dict[str, object]:
    return {"type": "image", "image": 1, "description": "", "legende": "", "credit": ""} | champs


def corps_complet() -> list[dict[str, object]]:
    return [
        {
            "type": "paragraphe",
            "texte": [{"texte": "Le "}, {"texte": "règlement", "gras": True, "italique": True, "lien": "/actualites"}],
        },
        intertitre(niveau=3),
        citation(auteur="Le directeur"),
        liste(numerotee=True, elements=[segments("un"), segments("deux")]),
        {
            "type": "tableau",
            "colonnes": [{"titre": "Rang", "alignement": "gauche"}, {"titre": "Points", "alignement": "droite"}],
            "lignes": [["1", ""]],
        },
        image(image=creer_image().pk, description="Une salle", legende="La salle", credit="FBSE"),
    ]


def test_accepte_les_six_types() -> None:
    corps = corps_complet()

    assert valider_blocs(corps, "fr") == corps


def test_une_seule_requete_pour_les_images_du_corps(django_assert_num_queries: DjangoAssertNumQueries) -> None:
    corps = [image(image=creer_image().pk) for _ in range(3)]

    with django_assert_num_queries(1):
        assert valider_blocs(corps, "fr") == corps


def test_retire_les_styles_faux_de_la_copie() -> None:
    bloc = {"type": "paragraphe", "texte": [{"texte": "a", "gras": False, "italique": False}]}

    assert valider_blocs([bloc], "fr") == [paragraphe("a")]
    assert bloc["texte"] == [{"texte": "a", "gras": False, "italique": False}]


def test_textes_visibles_hors_images() -> None:
    assert list(textes(valider_blocs(corps_complet(), "fr"))) == [
        "Le règlement",
        "Titre",
        "Dit.",
        "Le directeur",
        "un",
        "deux",
        "Rang",
        "Points",
        "1",
        "",
    ]


@pytest.mark.parametrize(
    "bloc",
    [
        "texte",
        {"type": "video", "texte": "x"},
        {"type": ["paragraphe"]},
        {"texte": segments("x")},
        paragraphe("x") | {"couleur": "rouge"},
        {"type": "paragraphe", "texte": [{"texte": "x", "html": "<b>"}]},
        {"type": "paragraphe"},
        {"type": "paragraphe", "texte": [{"gras": True}]},
        {"type": "paragraphe", "texte": "x"},
        {"type": "paragraphe", "texte": ["x"]},
        {"type": "paragraphe", "texte": []},
        {"type": "paragraphe", "texte": segments("a", "")},
        {"type": "paragraphe", "texte": segments("  ", " ")},
        {"type": "paragraphe", "texte": [{"texte": 1}]},
        {"type": "paragraphe", "texte": [{"texte": "x", "gras": "oui"}]},
        {"type": "paragraphe", "texte": [{"texte": "x", "italique": 1}]},
        {"type": "paragraphe", "texte": [{"texte": "x", "lien": "javascript:alert(1)"}]},
        {"type": "paragraphe", "texte": [{"texte": "x", "lien": None}]},
        {"type": "paragraphe", "texte": [{"texte": "x", "lien": "https://exemple.bj/" + "a" * 2000}]},
        {"type": "paragraphe", "texte": segments("a" * 2500, "b" * 2501)},
        {"type": "paragraphe", "texte": segments(*["a"] * 201)},
        intertitre(texte="   "),
        intertitre(niveau=1),
        intertitre(niveau=4),
        intertitre(niveau=2.0),
        intertitre(niveau=True),
        intertitre(texte="a" * 5001),
        citation(texte=[]),
        citation(auteur=None),
        citation(auteur="<script>alert(1)</script>"),
        liste(numerotee=1),
        liste(elements=[]),
        liste(elements=[[]]),
        liste(elements="x"),
        liste(elements=[segments("x")] * 101),
        tableau(colonnes=0),
        tableau(colonnes=9),
        tableau(lignes=0),
        tableau(lignes=101),
        tableau(cellule=" "),
        tableau() | {"lignes": [["1"]]},
        tableau() | {"lignes": ["12"]},
        tableau() | {"colonnes": [{"titre": " ", "alignement": "gauche"}], "lignes": [["1"]]},
        tableau() | {"colonnes": [{"titre": "A", "alignement": "centre"}], "lignes": [["1"]]},
        tableau() | {"colonnes": [{"titre": "A"}], "lignes": [["1"]]},
        tableau(cellule="<script>alert(1)</script>"),
        image(image=999_999),
        image(image=10**30),
        image(image=True),
        image(image="1"),
        image(description=None),
        paragraphe("\x00"),
        paragraphe("a\ud800"),
        paragraphe("<script>alert(1)</script>"),
        paragraphe("<p>texte</p>"),
        paragraphe("<!-- x -->"),
        paragraphe('<a href="x">'),
        paragraphe("<br/>"),
    ],
)
def test_refuse(bloc: Any) -> None:
    creer_image()

    with pytest.raises(BlocRefuse) as refus:
        valider_blocs([BLOC_VALIDE, bloc], "en")

    assert (refus.value.langue, refus.value.numero) == ("en", 2)
    assert str(refus.value).startswith("Corps (en), bloc 2 : ")


def test_refuse_201_blocs() -> None:
    with pytest.raises(BlocRefuse) as refus:
        valider_blocs([BLOC_VALIDE] * 201, "fr")

    assert refus.value.numero is None
    assert str(refus.value).startswith("Corps (fr) : ")


def test_accepte_les_bornes() -> None:
    corps = [paragraphe("a" * 5000), tableau(colonnes=8, lignes=100), *[BLOC_VALIDE] * 198]

    assert len(valider_blocs(corps, "fr")) == 200


@pytest.mark.parametrize("corps", [None, "texte", {"type": "paragraphe"}])
def test_refuse_un_corps_qui_n_est_pas_une_liste(corps: object) -> None:
    with pytest.raises(ArticleRefuse, match=r"Corps \(fr\) : "):
        valider_blocs(corps, "fr")


@pytest.mark.parametrize("texte", ["score < 3", "j'<3 ce jeu", "<jean@exemple.bj>", "a <b"])
def test_les_chevrons_ordinaires_passent(texte: str) -> None:
    assert valider_blocs([paragraphe(texte)], "fr") == [paragraphe(texte)]


@pytest.mark.parametrize(
    "adresse",
    [
        "/actualites",
        "/actualites?categorie=competition#haut",
        "https://exemple.bj/a",
        "HTTPS://exemple.bj",
        "http://exemple.bj",
        "mailto:a@exemple.bj",
    ],
)
def test_liens_autorises(adresse: str) -> None:
    assert est_lien_autorise(adresse)


@pytest.mark.parametrize(
    "adresse",
    [
        "javascript:alert(1)",
        "JAVASCRIPT:x",
        "data:text/html,x",
        "//exemple.bj",
        "/\\exemple.bj",
        "/en//exemple.bj",
        "/fr//exemple.bj",
        "www.exemple.bj",
        "https://",
        "https://:80/a",
        "https://[",
        "mailto:personne",
        "ftp://x",
        " https://x",
        "https://x\n",
        "https://x\x7f",
        "https://exemple.bj\\a",
        "",
    ],
)
def test_liens_refuses(adresse: str) -> None:
    assert not est_lien_autorise(adresse)
