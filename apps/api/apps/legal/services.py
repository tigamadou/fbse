"""Seule porte d'écriture des documents légaux : tout est validé avant d'écrire."""

import re
from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from datetime import date
from typing import Any

from django.db import IntegrityError, connection, transaction
from django.utils import timezone

from apps.actualites.blocs import CARACTERES_MAX, ArticleRefuse, valider_blocs, verifier_sans_balise
from apps.legal.lecture import derniere_publiee
from apps.legal.models import Version
from apps.noyau.traduction import Langue

NUMERO = re.compile(r"(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)")
CLE_ARTICLE = re.compile(r"[a-z0-9]+(-[a-z0-9]+)*")
ENTIER_MAX = 32767
ARTICLES_MAX = 100
CLE_MAX = 80
TITRE_MAX = 160
# id="contenu" est la cible du lien d'évitement du site, et l'ancre d'un article est sa clé
CLE_RESERVEE = "contenu"
BLOCS_PERMIS = ("paragraphe", "liste")


class VersionRefusee(Exception):
    """Version qui ne convient pas ; le message est affichable au rédacteur et rien n'est écrit."""


@dataclass(frozen=True, kw_only=True)
class DonneesVersion:
    document: str
    numero: str
    mis_a_jour_le: date
    introduction_fr: str
    articles_fr: Sequence[Mapping[str, object]]
    introduction_en: str = ""
    articles_en: Sequence[Mapping[str, object]] = ()
    provisoire: bool = True


def _numero(numero: str) -> tuple[int, int]:
    # La longueur d'abord : « int » refuse par une autre erreur les nombres démesurés
    morceaux = NUMERO.fullmatch(numero) if len(numero) <= len(f"{ENTIER_MAX}.{ENTIER_MAX}") else None
    if morceaux is None or max(int(morceaux[1]), int(morceaux[2])) > ENTIER_MAX:
        raise VersionRefusee(f"numero : deux entiers de 0 à {ENTIER_MAX}, comme « 1.0 »")
    return int(morceaux[1]), int(morceaux[2])


def _texte_simple(nom: str, valeur: object, maximum: int) -> str:
    """Texte sans espaces autour, sans HTML ni retour à la ligne ; il peut être vide."""
    if not isinstance(valeur, str):
        raise VersionRefusee(f"{nom} : un texte est attendu")
    texte = valeur.strip()
    if len(texte) > maximum:
        raise VersionRefusee(f"{nom} : {maximum} caractères au plus")
    try:
        verifier_sans_balise(texte)
    except ArticleRefuse as refus:
        raise VersionRefusee(f"{nom} : {refus}") from refus
    return texte


def _corps(cle: str, corps: object, langue: Langue) -> list[dict[str, object]]:
    if not isinstance(corps, list) or not corps:
        raise VersionRefusee(f"{cle} : le corps est une liste non vide de blocs")
    # Avant la validation commune, qui accepte aussi les autres blocs des actualités
    if not all(isinstance(bloc, dict) and bloc.get("type") in BLOCS_PERMIS for bloc in corps):
        raise VersionRefusee(f"{cle} : seuls les paragraphes et les listes sont permis")
    try:
        return valider_blocs(corps, langue)
    except ArticleRefuse as refus:
        raise VersionRefusee(f"{cle} : {refus}") from refus


def _article(article: object, langue: Langue) -> dict[str, object]:
    if not isinstance(article, Mapping) or set(article) != {"cle", "titre", "corps"}:
        raise VersionRefusee(f"Articles ({langue}) : chacun a une clé, un titre et un corps, rien d'autre")
    cle = article["cle"]
    if not isinstance(cle, str) or len(cle) > CLE_MAX or not CLE_ARTICLE.fullmatch(cle):
        raise VersionRefusee(f"Articles ({langue}) : clé en minuscules, chiffres et tirets, {CLE_MAX} au plus")
    if cle == CLE_RESERVEE:
        raise VersionRefusee(f"Articles ({langue}) : la clé « {cle} » est réservée")
    titre = _texte_simple(f"{cle} : titre ({langue})", article["titre"], TITRE_MAX)
    if not titre:
        raise VersionRefusee(f"{cle} : titre ({langue}) obligatoire")
    return {"cle": cle, "titre": titre, "corps": _corps(cle, article["corps"], langue)}


def _articles(articles: object, langue: Langue) -> list[dict[str, object]]:
    if not isinstance(articles, list | tuple) or len(articles) > ARTICLES_MAX:
        raise VersionRefusee(f"Articles ({langue}) : une liste de {ARTICLES_MAX} au plus")
    valides = [_article(article, langue) for article in articles]
    if len({article["cle"] for article in valides}) != len(valides):
        raise VersionRefusee(f"Articles ({langue}) : deux articles ont la même clé")
    return valides


def _champs(donnees: DonneesVersion) -> dict[str, Any]:
    """Champs du modèle, contrôlés et normalisés."""
    if donnees.document not in Version.Cle.values:
        raise VersionRefusee("document : document inconnu")
    majeur, mineur = _numero(donnees.numero)
    if donnees.mis_a_jour_le > timezone.localdate():
        raise VersionRefusee("mis_a_jour_le : la date ne peut pas être dans le futur")
    introduction_fr = _texte_simple("introduction_fr", donnees.introduction_fr, CARACTERES_MAX)
    if not introduction_fr:
        raise VersionRefusee("introduction_fr : obligatoire")
    introduction_en = _texte_simple("introduction_en", donnees.introduction_en, CARACTERES_MAX)
    articles_fr = _articles(donnees.articles_fr, "fr")
    if not articles_fr:
        raise VersionRefusee("Articles (fr) : au moins un")
    articles_en = _articles(donnees.articles_en, "en")
    cles_en = [article["cle"] for article in articles_en]
    if (introduction_en or articles_en) and not (
        introduction_en and cles_en == [article["cle"] for article in articles_fr]
    ):
        raise VersionRefusee(
            "La version en anglais est complète ou absente : introduction et mêmes articles, dans le même ordre"
        )
    return {
        "document": donnees.document,
        "majeur": majeur,
        "mineur": mineur,
        "mis_a_jour_le": donnees.mis_a_jour_le,
        "introduction_fr": introduction_fr,
        "introduction_en": introduction_en,
        "articles_fr": articles_fr,
        "articles_en": articles_en,
        "provisoire": donnees.provisoire,
    }


def _verifier_superieur(document: str, majeur: int, mineur: int) -> None:
    publiee = derniere_publiee(document)
    if publiee is not None and (majeur, mineur) <= (publiee.majeur, publiee.mineur):
        raise VersionRefusee(f"numero : il doit être supérieur à {publiee.numero}, dernier numéro publié")


def _verrouiller(version: Version) -> None:
    """Relit la ligne et la réserve jusqu'à la fin de la transaction : l'objet reçu peut être périmé."""
    try:
        version.refresh_from_db(from_queryset=Version.objects.select_for_update())
    except Version.DoesNotExist as absente:
        raise VersionRefusee("Cette version n'existe plus") from absente


def _verrouiller_brouillon(version: Version) -> None:
    _verrouiller(version)
    if version.publiee:
        raise VersionRefusee(f"La version {version.numero} est publiée : elle ne se modifie ni ne se supprime")


@transaction.atomic
def enregistrer_version(donnees: DonneesVersion, version: Version | None = None) -> Version:
    """Crée la version, en brouillon, ou modifie ce brouillon."""
    champs = _champs(donnees)
    _verifier_superieur(donnees.document, champs["majeur"], champs["mineur"])
    if version is None:
        version = Version()
    else:
        _verrouiller_brouillon(version)
    for nom, valeur in champs.items():
        setattr(version, nom, valeur)
    try:
        with transaction.atomic():
            version.save()
    except IntegrityError as doublon:
        raise VersionRefusee(f"numero : {version.numero} existe déjà pour ce document") from doublon
    return version


@transaction.atomic
def supprimer(version: Version) -> None:
    """Supprime un brouillon."""
    _verrouiller_brouillon(version)
    version.delete()


def _reserver_document(document: str) -> None:
    """Verrou du document jusqu'à la fin de la transaction : un verrou de ligne ne suffit pas, avant la première
    publication il n'y a aucune ligne à verrouiller."""
    with connection.cursor() as curseur:
        curseur.execute("SELECT pg_advisory_xact_lock(hashtextextended(%s, 0))", [f"legal:{document}"])


@transaction.atomic
def publier(version: Version) -> Version:
    """Publie la version ; déjà publiée, rien ne change."""
    _verrouiller(version)
    if not version.publiee:
        _reserver_document(version.document)
        # Après le verrou : une publication simultanée est alors terminée et visible
        _verifier_superieur(version.document, version.majeur, version.mineur)
        version.publiee = True
        version.save(update_fields=["publiee"])
    return version


@transaction.atomic
def publier_texte(donnees: DonneesVersion) -> Version:
    """Crée et publie la version ; rejouée à l'identique, ne fait rien."""
    champs = _champs(donnees)
    version = Version.objects.filter(
        document=champs["document"], majeur=champs["majeur"], mineur=champs["mineur"]
    ).first()
    if version is None or not version.publiee:
        return publier(enregistrer_version(donnees, version))
    if any(getattr(version, nom) != valeur for nom, valeur in champs.items()):
        raise VersionRefusee(f"{version} est déjà publiée avec un autre contenu : publier un nouveau numéro")
    return version
