"""Liens courts des articles, préfixe « a » (voir `apps.liens.contrat`). La cible est la clé de l'article."""

import re

from apps.liens.contrat import Contenu, Indisponible, Texte

PREFIXE = "a"

CATEGORIES_EN = {
    "competition": "Competition",
    "institution": "Institution",
    "selection": "National team",
    "communaute": "Community",
}


def trouver(cible: str) -> Contenu | Indisponible:
    from apps.actualites.lecture import etat_de, langue_article
    from apps.actualites.models import Article
    from apps.liens.services import Absent

    article = Article.objects.filter(pk=cible).first() if re.fullmatch("[0-9]{1,18}", cible) else None
    if article is None:
        return Indisponible.SUPPRIME
    etat = etat_de(article)
    if etat is Absent.SUPPRIME:
        return Indisponible.SUPPRIME
    if etat is Absent.INTROUVABLE:
        return Indisponible.NON_PUBLIE

    en = None
    if langue_article(article, "en") == "en":
        en = Texte(titre=article.titre_en, surtitre=CATEGORIES_EN[article.categorie])
    return Contenu(
        page=f"/actualites/{article.slug}",
        fr=Texte(titre=article.titre_fr, surtitre=article.get_categorie_display()),
        en=en,
    )
