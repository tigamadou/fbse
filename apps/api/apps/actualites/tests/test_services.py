from datetime import timedelta
from typing import Any

import pytest
from django.utils import timezone

from apps.actualites.blocs import ArticleRefuse, BlocRefuse
from apps.actualites.models import SIGNATURE, Article
from apps.actualites.services import DonneesArticle, enregistrer_article
from apps.actualites.tests.fabriques import creer_image, paragraphe
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db


def donnees(**champs: object) -> DonneesArticle:
    valeurs: dict[str, Any] = {
        "categorie": "competition",
        "titre_fr": "La finale",
        "chapo_fr": "Chapô",
        "corps_fr": [paragraphe("Texte.")],
    }
    return DonneesArticle(**(valeurs | champs))


def test_enregistre_un_brouillon() -> None:
    image, tournoi = creer_image(), creer_tournoi()

    article = enregistrer_article(
        donnees(
            titre_fr="  La finale  ",
            titre_en="The final",
            chapo_en="Standfirst",
            corps_en=[paragraphe("Text.")],
            image=image,
            description_photo_fr="Une salle",
            description_photo_en="A room",
            legende_fr="Légende",
            legende_en="Caption",
            credit=" FBSE ",
            signature="  ",
            vedette=True,
            tournoi=tournoi,
        )
    )

    article.refresh_from_db()
    assert (article.etat, article.publie_le, article.slug) == ("brouillon", None, "la-finale")
    assert (article.titre_fr, article.titre_en, article.credit) == ("La finale", "The final", "FBSE")
    assert (article.chapo_fr, article.chapo_en) == ("Chapô", "Standfirst")
    assert (article.corps_fr, article.corps_en) == ([paragraphe("Texte.")], [paragraphe("Text.")])
    assert (article.description_photo_fr, article.description_photo_en) == ("Une salle", "A room")
    assert (article.legende_fr, article.legende_en) == ("Légende", "Caption")
    assert (article.signature, article.vedette, article.image, article.tournoi) == (SIGNATURE, True, image, tournoi)


@pytest.mark.parametrize(
    ("titre", "slug"),
    [
        ("Cœur d'Ève : la finale", "coeur-deve-la-finale"),
        ("ŒUVRE Ægide", "oeuvre-aegide"),
        ("« … » !", "article"),
        ("œ" * 59 + "a bb", "oe" * 59 + "a"),
        ("œ" * 70, "oe" * 60),
    ],
)
def test_slug_tire_du_titre_francais(titre: str, slug: str) -> None:
    assert enregistrer_article(donnees(titre_fr=titre)).slug == slug


def test_slug_unique() -> None:
    slugs = [enregistrer_article(donnees()).slug for _ in range(3)]

    assert slugs == ["la-finale", "la-finale-2", "la-finale-3"]


def test_slug_suit_le_titre_du_brouillon() -> None:
    article = enregistrer_article(donnees())

    enregistrer_article(donnees(titre_fr="La demi-finale"), article)

    assert Article.objects.get().slug == "la-demi-finale"


def test_slug_fige_apres_publication() -> None:
    article = enregistrer_article(donnees())
    article.publie_le = timezone.now() - timedelta(days=1)
    article.save()

    enregistrer_article(donnees(titre_fr="Autre titre"), article)

    assert Article.objects.values_list("titre_fr", "slug").get() == ("Autre titre", "la-finale")


def test_reenregistrer_garde_son_slug() -> None:
    article = enregistrer_article(donnees())

    assert enregistrer_article(donnees(), article).slug == "la-finale"


@pytest.mark.parametrize(
    "champs",
    [
        {"categorie": "sport"},
        {"titre_fr": "   "},
        {"chapo_fr": " "},
        {"corps_fr": []},
        {"titre_fr": "a" * 121},
        {"titre_en": "a" * 121},
        {"chapo_fr": "a" * 301},
        {"titre_fr": "<b>Gras</b>"},
        {"chapo_en": "a\nb"},
        {"signature": "a" * 121},
        {"credit": "a" * 121},
        {"image": None, "legende_fr": "<i>x</i>"},
    ],
)
def test_refuse(champs: dict[str, object]) -> None:
    with pytest.raises(ArticleRefuse):
        enregistrer_article(donnees(**champs))

    assert Article.objects.count() == 0


def test_le_refus_nomme_le_champ() -> None:
    with pytest.raises(ArticleRefuse, match=r"chapo_fr : "):
        enregistrer_article(donnees(chapo_fr="a" * 301))


def test_un_refus_ne_change_pas_l_article() -> None:
    article = enregistrer_article(donnees())

    with pytest.raises(BlocRefuse) as refus:
        enregistrer_article(donnees(titre_fr="Nouveau", corps_en=[{"type": "video"}]), article)

    assert refus.value.langue == "en"
    assert (article.titre_fr, article.slug) == ("La finale", "la-finale")
    assert Article.objects.values_list("titre_fr", "slug").get() == ("La finale", "la-finale")


def test_sans_image_les_textes_de_photo_sont_vides() -> None:
    article = enregistrer_article(
        donnees(description_photo_fr="d", description_photo_en="d", legende_fr="l", legende_en="l", credit="c")
    )

    assert [
        article.description_photo_fr,
        article.description_photo_en,
        article.legende_fr,
        article.legende_en,
        article.credit,
    ] == [""] * 5
