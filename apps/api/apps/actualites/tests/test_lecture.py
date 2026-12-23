from datetime import timedelta

import pytest
from django.utils import timezone

from apps.actualites.lecture import code_courant, etat_public, langue_article, lies, lister, minutes, traduit_en
from apps.actualites.models import Article
from apps.actualites.tests.fabriques import creer_article, paragraphe
from apps.liens.services import Absent, creer_lien
from apps.noyau.traduction import Langue

pytestmark = pytest.mark.django_db

TRADUIT: dict[str, object] = {
    "titre_en": "English title",
    "chapo_en": "Standfirst",
    "corps_en": [paragraphe("Text.")],
    "description_photo_fr": "Salle",
    "description_photo_en": "Room",
    "legende_fr": "Légende",
    "legende_en": "Caption",
}

CAS_DE_LANGUE = [
    ({}, "en"),
    ({"titre_en": ""}, "fr"),
    ({"chapo_en": ""}, "fr"),
    ({"corps_en": []}, "fr"),
    ({"description_photo_en": ""}, "fr"),
    ({"legende_en": ""}, "fr"),
    ({"description_photo_fr": "", "description_photo_en": "", "legende_fr": "", "legende_en": ""}, "en"),
]


def il_y_a(jours: int) -> object:
    return timezone.now() - timedelta(days=jours)


def slugs(articles: list[Article]) -> list[str]:
    return [article.slug for article in articles]


@pytest.mark.parametrize(("manque", "attendue"), CAS_DE_LANGUE)
def test_langue_article(manque: dict[str, object], attendue: Langue) -> None:
    article = creer_article(**(TRADUIT | manque))

    assert langue_article(article, "en") == attendue
    assert langue_article(article, "fr") == "fr"


@pytest.mark.parametrize(("manque", "attendue"), CAS_DE_LANGUE)
def test_traduit_en_concorde_avec_langue_article(manque: dict[str, object], attendue: Langue) -> None:
    creer_article(**(TRADUIT | manque))

    assert Article.objects.filter(traduit_en()).exists() == (attendue == "en")
    assert Article.objects.exclude(traduit_en()).exists() == (attendue == "fr")


@pytest.mark.parametrize(("mots", "attendues"), [(0, 1), (200, 1), (201, 2), (400, 2), (401, 3)])
def test_minutes(mots: int, attendues: int) -> None:
    corps = [paragraphe(" ".join(["mot"] * (mots - 1)))] if mots > 1 else []

    assert minutes(creer_article(chapo_fr="Un" if mots else "", corps_fr=corps), "fr") == attendues


def test_minutes_dans_la_langue_servie() -> None:
    article = creer_article(chapo_en="Standfirst", corps_en=[paragraphe("word " * 200)])

    assert (minutes(article, "fr"), minutes(article, "en")) == (1, 2)


def test_mot_coupe_par_le_gras() -> None:
    bloc = {"type": "paragraphe", "texte": [{"texte": "mo", "gras": True}, {"texte": "t " * 199}]}
    image = {"type": "image", "image": 1, "description": "a b c", "legende": "d e", "credit": "f"}

    assert minutes(creer_article(chapo_fr="", corps_fr=[bloc, image]), "fr") == 1


@pytest.mark.parametrize(("titre", "recherche"), [("La sélection", "SELECTION"), ("La selection", "Sélection")])
def test_recherche_sans_accents_ni_casse(titre: str, recherche: str) -> None:
    article = creer_article(titre_fr=titre)
    creer_article()

    assert lister("", recherche, "1", "fr").articles == [article]


def test_tous_les_mots() -> None:
    article = creer_article(titre_fr="La finale Tekken", chapo_fr="À Cotonou")
    creer_article(titre_fr="La finale", chapo_fr="À Parakou")

    assert lister("", "  cotonou   finale ", "1", "fr").articles == [article]
    assert lister("", "finale bohicon", "1", "fr").articles == []


def test_recherche_dans_la_langue_servie() -> None:
    traduit = creer_article(titre_fr="Coupe", publie_le=il_y_a(1), **(TRADUIT | {"titre_en": "Cup"}))
    non_traduit = creer_article(titre_fr="Coupe nationale", publie_le=il_y_a(2))

    assert lister("", "coupe", "1", "en").articles == [non_traduit]
    assert lister("", "cup", "1", "en").articles == [traduit]
    assert lister("", "coupe", "1", "fr").articles == [traduit, non_traduit]
    assert lister("", "cup", "1", "fr").articles == []


@pytest.mark.parametrize("motif", ["%", "_", "\\"])
def test_caracteres_de_motif(motif: str) -> None:
    article = creer_article(titre_fr=f"Titre {motif} spécial")
    creer_article()

    assert lister("", motif, "1", "fr").articles == [article]


def test_q_coupee_a_100() -> None:
    article = creer_article(titre_fr="a" * 100)

    assert lister("", "a" * 100 + "zzz", "1", "fr").articles == [article]


def test_q_avec_octet_nul() -> None:
    article = creer_article(titre_fr="finale")

    assert lister("", "fi\x00nale", "1", "fr").articles == [article]


def test_vedette_hors_de_la_grille_sur_toutes_les_pages() -> None:
    articles = [creer_article(publie_le=il_y_a(jours), vedette=jours in (2, 5)) for jours in range(1, 15)]
    vedette = articles[1]

    pages = [lister("", "", str(numero), "fr") for numero in (1, 2, 3)]

    assert [page.vedette for page in pages] == [vedette, None, None]
    assert [len(page.articles) for page in pages] == [6, 6, 1]
    assert [page.total for page in pages] == [13, 13, 13]
    assert [page.page for page in pages] == [1, 2, 3]
    assert [a for page in pages for a in page.articles] == [a for a in articles if a != vedette]


@pytest.mark.parametrize(("categorie", "q"), [("competition", ""), ("", "article")])
def test_filtre_ou_recherche_sans_vedette(categorie: str, q: str) -> None:
    article = creer_article(vedette=True)

    page = lister(categorie, q, "1", "fr")

    assert (page.vedette, page.articles, page.total) == (None, [article], 1)


def test_filtre_par_categorie_et_categorie_inconnue() -> None:
    competition = creer_article(publie_le=il_y_a(2))
    institution = creer_article(categorie="institution", publie_le=il_y_a(1))

    assert lister("competition", "", "1", "fr").articles == [competition]
    assert lister("sport", "  ", "1", "fr").articles == [institution, competition]


@pytest.mark.parametrize(
    ("page", "attendue"),
    [("0", 1), ("-1", 1), ("abc", 1), ("", 1), ("²", 1), ("02", 2), ("99", 2), ("999999999999999999999", 2),
     ("9" * 5000, 2)],
)  # fmt: skip
def test_page_hors_bornes(page: str, attendue: int) -> None:
    for jours in range(7):
        creer_article(publie_le=il_y_a(jours))

    assert lister("", "", page, "fr").page == attendue


def test_aucun_resultat() -> None:
    page = lister("", "", "3", "fr")

    assert (page.vedette, page.articles, page.page, page.total) == (None, [], 1, 0)


def test_non_visibles_absents() -> None:
    visible = creer_article(titre_fr="Finale visible", publie_le=il_y_a(3))
    for champs in (
        {"etat": Article.Etat.BROUILLON, "publie_le": None},
        {"publie_le": timezone.now() + timedelta(days=1)},
        {"etat": Article.Etat.RETIRE},
    ):
        creer_article(titre_fr="Finale cachée", vedette=True, **champs)

    liste = lister("", "", "1", "fr")

    assert (liste.vedette, liste.articles, liste.total) == (None, [visible], 1)
    assert lister("", "finale", "1", "fr").articles == [visible]
    assert lies(creer_article()) == [visible]


def test_lies_meme_categorie_puis_recents() -> None:
    article = creer_article(publie_le=il_y_a(1))
    autre_recent = creer_article(categorie="institution", publie_le=il_y_a(2))
    meme_ancien = creer_article(publie_le=il_y_a(10))
    autre_ancien = creer_article(categorie="communaute", publie_le=il_y_a(3))
    creer_article(categorie="communaute", publie_le=il_y_a(20))

    assert slugs(lies(article)) == slugs([meme_ancien, autre_recent, autre_ancien])


@pytest.mark.parametrize(
    ("champs", "attendu"),
    [
        ({"etat": "brouillon", "publie_le": None}, Absent.INTROUVABLE),
        ({"etat": "brouillon"}, Absent.INTROUVABLE),
        ({"publie_le": timezone.now() + timedelta(days=30)}, Absent.INTROUVABLE),
        ({"etat": "retire"}, Absent.SUPPRIME),
        ({"etat": "retire", "publie_le": timezone.now() + timedelta(days=30)}, Absent.INTROUVABLE),
        ({"etat": "retire", "publie_le": None}, Absent.INTROUVABLE),
        ({}, None),
    ],
)
def test_etat_public(champs: dict[str, object], attendu: Absent | None) -> None:
    article = creer_article(**champs)

    assert etat_public(article.slug) == (attendu or article)


def test_etat_public_d_un_slug_inconnu() -> None:
    assert etat_public("inconnu") is Absent.INTROUVABLE


def test_code_courant_est_le_plus_recent() -> None:
    article = creer_article()
    assert code_courant(article) == ""

    creer_lien("a", str(article.pk), "ancien")
    creer_lien("a", str(article.pk), "recent")

    assert code_courant(article) == "recent"
