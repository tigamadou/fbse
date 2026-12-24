from datetime import timedelta

from django.utils import timezone

from apps.actualites.models import Article
from apps.actualites.services import DonneesArticle, enregistrer_article, publier
from apps.actualites.tests.fabriques import paragraphe
from apps.chiffres.models import ChiffreCle
from apps.images.models import Image


def donnees_article(
    titre: str, *, vedette: bool = False, anglais: bool = False, image: Image | None = None
) -> DonneesArticle:
    return DonneesArticle(
        categorie=Article.Categorie.COMPETITION,
        titre_fr=titre,
        chapo_fr="Chapô",
        corps_fr=[paragraphe("Texte.")],
        titre_en=f"{titre} (en)" if anglais else "",
        chapo_en="Standfirst" if anglais else "",
        corps_en=[paragraphe("Text.")] if anglais else [],
        vedette=vedette,
        image=image,
    )


def article(
    titre: str, *, vedette: bool = False, il_y_a: timedelta, anglais: bool = False, image: Image | None = None
) -> Article:
    donnees = donnees_article(titre, vedette=vedette, anglais=anglais, image=image)
    return publier(enregistrer_article(donnees), le=timezone.now() - il_y_a)


def chiffre(cle: ChiffreCle.Cle, valeur: int) -> ChiffreCle:
    return ChiffreCle.objects.create(cle=cle, valeur=valeur)
