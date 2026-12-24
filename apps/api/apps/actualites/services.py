"""Seule porte d'écriture des articles : tout est validé avant d'écrire."""

from collections.abc import Sequence
from dataclasses import dataclass
from datetime import datetime
from typing import cast

from django.db import models, transaction
from django.utils import timezone
from django.utils.text import slugify

from apps.actualites.blocs import ArticleRefuse, BlocRefuse, valider_blocs, verifier_sans_balise
from apps.actualites.liens import PREFIXE
from apps.actualites.models import SIGNATURE, Article
from apps.images.models import Image
from apps.liens.models import Lien
from apps.liens.services import creer_lien
from apps.tournois.models import Tournoi

# Sous la taille du champ, pour laisser la place du suffixe « -2 », « -3 »…
LONGUEUR_SLUG = 120
# « slugify » supprimerait ces lettres
LIGATURES = str.maketrans({"œ": "oe", "Œ": "Oe", "æ": "ae", "Æ": "Ae"})
TEXTES_DE_PHOTO = ("description_photo_fr", "description_photo_en", "legende_fr", "legende_en", "credit")
TEXTES_SIMPLES = ("titre_fr", "titre_en", "chapo_fr", "chapo_en", *TEXTES_DE_PHOTO, "signature")


@dataclass(frozen=True, kw_only=True)
class DonneesArticle:
    categorie: str
    titre_fr: str
    chapo_fr: str
    corps_fr: Sequence[object]
    titre_en: str = ""
    chapo_en: str = ""
    corps_en: Sequence[object] = ()
    image: Image | None = None
    description_photo_fr: str = ""
    description_photo_en: str = ""
    legende_fr: str = ""
    legende_en: str = ""
    credit: str = ""
    signature: str = SIGNATURE
    vedette: bool = False
    tournoi: Tournoi | None = None


def _texte_simple(nom: str, valeur: str) -> str:
    texte = valeur.strip()
    champ = cast("models.CharField[str, str]", Article._meta.get_field(nom))
    maximum = cast(int, champ.max_length)
    try:
        if len(texte) > maximum:
            raise ArticleRefuse(f"{maximum} caractères au plus")
        verifier_sans_balise(texte)
    except ArticleRefuse as refus:
        raise ArticleRefuse(f"{nom} : {refus}") from refus
    return texte


def racine_slug(titre: str) -> str:
    """Slug tiré d'un titre, avant le suffixe qui le rend unique."""
    return slugify(titre.translate(LIGATURES))[:LONGUEUR_SLUG].rstrip("-") or "article"


def _slug_libre(titre: str, article: Article) -> str:
    racine = racine_slug(titre)
    autres = Article.objects.exclude(pk=article.pk)
    slug, numero = racine, 1
    while autres.filter(slug=slug).exists():
        numero += 1
        slug = f"{racine}-{numero}"
    return slug


def enregistrer_article(donnees: DonneesArticle, article: Article | None = None) -> Article:
    """Crée l'article, en brouillon, ou remplace son contenu. Un refus ne change rien, ni en base ni sur l'objet."""
    if donnees.categorie not in Article.Categorie.values:
        raise ArticleRefuse("categorie : catégorie inconnue")
    textes = {nom: _texte_simple(nom, getattr(donnees, nom)) for nom in TEXTES_SIMPLES}
    for nom in ("titre_fr", "chapo_fr"):
        if not textes[nom]:
            raise ArticleRefuse(f"{nom} : obligatoire")
    corps_fr = valider_blocs(donnees.corps_fr, "fr")
    corps_en = valider_blocs(donnees.corps_en, "en")
    if not corps_fr:
        raise BlocRefuse("au moins un bloc est obligatoire", "fr")

    textes["signature"] = textes["signature"] or SIGNATURE
    if donnees.image is None:
        textes |= dict.fromkeys(TEXTES_DE_PHOTO, "")

    article = article or Article()
    for nom, valeur in textes.items():
        setattr(article, nom, valeur)
    article.categorie = donnees.categorie
    article.corps_fr, article.corps_en = corps_fr, corps_en
    article.image, article.vedette, article.tournoi = donnees.image, donnees.vedette, donnees.tournoi
    # L'adresse suit le titre jusqu'à la première publication, puis ne change plus
    if article.publie_le is None:
        article.slug = _slug_libre(article.titre_fr, article)
    article.save()
    return article


def publier(article: Article, le: datetime | None = None, code: str | None = None) -> Article:
    """Rend l'article visible à la date voulue et lui donne un lien court ; `code` en ajoute un choisi.

    Un code refusé (`CodeDejaPris`, `CodeInvalide`) ne publie rien. Une date atteinte ne redevient jamais future
    (`ArticleRefuse`) : l'article a été vu, son adresse est figée et son retrait doit répondre « supprimé ».
    """
    maintenant = timezone.now()
    if le is not None and le > maintenant and article.publie_le is not None and article.publie_le <= maintenant:
        raise ArticleRefuse("Un article déjà publié ne peut pas être reprogrammé à une date future.")
    cible = str(article.pk)
    with transaction.atomic():
        if not Lien.objects.filter(prefixe=PREFIXE, cible=cible).exists():
            creer_lien(PREFIXE, cible)
        if code is not None:
            creer_lien(PREFIXE, cible, code)
        article.etat = Article.Etat.PUBLIE
        article.publie_le = le or article.publie_le or timezone.now()
        article.save(update_fields=["etat", "publie_le"])
    return article


def retirer(article: Article) -> Article:
    """Sort un article publié du site ; il reste en base et ses liens répondent « supprimé »."""
    if article.etat != Article.Etat.PUBLIE:
        raise ArticleRefuse("Seul un article publié peut être retiré.")
    article.etat = Article.Etat.RETIRE
    # Jamais visible : sa date prévue, une fois passée, le ferait passer pour supprimé
    if article.publie_le is not None and article.publie_le > timezone.now():
        article.publie_le = None
    article.save(update_fields=["etat", "publie_le"])
    return article
