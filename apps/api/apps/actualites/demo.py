"""Articles de démonstration. Relançable : un article déjà là est laissé tel quel."""

from dataclasses import replace
from datetime import datetime

from django.utils import timezone

from apps.actualites import demo_articles as donnees
from apps.actualites.demo_articles import DESCRIPTIONS, Exemple, paragraphe
from apps.actualites.models import Article
from apps.actualites.services import DonneesArticle, enregistrer_article, publier, racine_slug, retirer
from apps.images.demo import photo_demo
from apps.tournois import demo as demo_tournois
from apps.tournois.models import Tournoi


def _present(exemple: Exemple) -> bool:
    return Article.objects.filter(slug=racine_slug(exemple.titre_fr)).exists()


def _donnees(exemple: Exemple) -> DonneesArticle:
    description = ("", "") if exemple.photo is None else DESCRIPTIONS[exemple.photo]
    traduit = bool(exemple.titre_en)
    return DonneesArticle(
        categorie=exemple.categorie,
        titre_fr=exemple.titre_fr,
        titre_en=exemple.titre_en,
        chapo_fr=exemple.chapo_fr,
        chapo_en=exemple.chapo_en,
        corps_fr=[paragraphe(exemple.texte_fr)],
        corps_en=[paragraphe(exemple.texte_en)] if traduit else [],
        image=None if exemple.photo is None else photo_demo(exemple.photo),
        description_photo_fr=description[0],
        description_photo_en=description[1] if traduit else "",
        vedette=exemple.vedette,
    )


def _publier(article: Article, jour: str, code: str | None = None) -> None:
    le = datetime.fromisoformat(f"{jour}T10:00:00").replace(tzinfo=timezone.get_current_timezone())
    publier(article, le=le, code=code)


def _charger_selection() -> None:
    exemple = donnees.SELECTION
    if _present(exemple):
        return
    image = photo_demo(donnees.PHOTO_DU_CORPS).pk
    complet = replace(
        _donnees(exemple),
        corps_fr=donnees.corps_selection_fr(image),
        corps_en=donnees.corps_selection_en(image),
        legende_fr=donnees.LEGENDE_SELECTION[0],
        legende_en=donnees.LEGENDE_SELECTION[1],
        credit="FBSE",
        tournoi=Tournoi.objects.get(slug=donnees.TOURNOI_SELECTION),
    )
    _publier(enregistrer_article(complet), str(exemple.le), donnees.CODE_SELECTION)


def charger() -> None:
    # « actualites » passe avant « tournois » dans l'ordre alphabétique ; celui-ci charge aussi les jeux
    demo_tournois.charger()
    _charger_selection()
    for exemple in donnees.ARTICLES:
        if not _present(exemple):
            article = enregistrer_article(_donnees(exemple))
            if exemple.le is not None:
                _publier(article, exemple.le)
    if not _present(donnees.RETIRE):
        article = enregistrer_article(_donnees(donnees.RETIRE))
        _publier(article, str(donnees.RETIRE.le))
        retirer(article)
