"""Seule porte d'écriture des jeux : tout est validé avant d'écrire."""

import re
from collections.abc import Sequence
from dataclasses import dataclass
from typing import cast

from django.db import IntegrityError, models, transaction
from django.utils import timezone

from apps.actualites.blocs import ArticleRefuse, verifier_sans_balise
from apps.images.models import Image
from apps.jeux.liens import PREFIXE, code_souhaite
from apps.jeux.models import AGES_PEGI, Jeu
from apps.liens.services import CodeDejaPris, creer_lien
from apps.textes.models import Document

ORDRE_MAX = 32767
PLATEFORMES_MAX = 6
PLATEFORME_LONGUEUR = 30
FORME_SLUG = re.compile(r"[a-z0-9]+(-[a-z0-9]+)*")
TEXTES = (
    "nom",
    "code",
    "slug",
    "nom_complet",
    "editeur",
    "genre_fr",
    "genre_en",
    "format",
    "presentation_fr",
    "presentation_en",
)


class JeuRefuse(Exception):
    """Message affichable, préfixé du champ ; rien n'est écrit."""


@dataclass(frozen=True, kw_only=True)
class DonneesJeu:
    nom: str
    code: str
    slug: str
    ordre: int = 0
    nom_complet: str = ""
    editeur: str = ""
    genre_fr: str = ""
    genre_en: str = ""
    format: str = ""
    plateformes: Sequence[str] = ()
    pegi: int | None = None
    presentation_fr: str = ""
    presentation_en: str = ""
    image: Image | None = None
    logo: Image | None = None
    banniere: Image | None = None
    reglement: Document | None = None


def _texte(champ: str, valeur: str, maximum: int) -> str:
    valeur = valeur.strip()
    if len(valeur) > maximum:
        raise JeuRefuse(f"{champ} : {maximum} caractères au plus")
    try:
        verifier_sans_balise(valeur)
    except ArticleRefuse as refus:
        raise JeuRefuse(f"{champ} : {refus}") from refus
    return valeur


def _longueur(champ: str) -> int:
    return cast(int, cast("models.CharField[str, str]", Jeu._meta.get_field(champ)).max_length)


def _plateformes(valeur: object) -> list[str]:
    # Une chaîne seule est aussi une séquence : elle donnerait une plateforme par lettre
    if not isinstance(valeur, list | tuple):
        raise JeuRefuse("plateformes : une liste est attendue")
    if len(valeur) > PLATEFORMES_MAX:
        raise JeuRefuse(f"plateformes : {PLATEFORMES_MAX} au plus")
    plateformes = []
    for element in valeur:
        if not isinstance(element, str) or not element.strip():
            raise JeuRefuse("plateformes : chacune est un texte non vide")
        plateformes.append(_texte("plateformes", element, PLATEFORME_LONGUEUR))
    return plateformes


def _valider(donnees: DonneesJeu) -> dict[str, object]:
    """Les valeurs à écrire, textes coupés de leurs espaces."""
    textes = {champ: _texte(champ, getattr(donnees, champ), _longueur(champ)) for champ in TEXTES}
    for champ in ("nom", "code", "slug"):
        if not textes[champ]:
            raise JeuRefuse(f"{champ} : obligatoire")
    if not FORME_SLUG.fullmatch(textes["slug"]):
        raise JeuRefuse("slug : minuscules, chiffres et tirets seulement")
    for champ in ("genre", "presentation"):
        if textes[f"{champ}_en"] and not textes[f"{champ}_fr"]:
            raise JeuRefuse(f"{champ}_en : le français est obligatoire avec l'anglais")
    if not 0 <= donnees.ordre <= ORDRE_MAX:
        raise JeuRefuse(f"ordre : de 0 à {ORDRE_MAX}")
    plateformes = _plateformes(donnees.plateformes)
    # « True » et « 12.0 » égalent des entiers
    if donnees.pegi is not None and not (type(donnees.pegi) is int and donnees.pegi in AGES_PEGI):
        raise JeuRefuse(f"pegi : {', '.join(map(str, AGES_PEGI))}, ou rien")
    reglement = donnees.reglement
    if reglement is not None and not (
        Document.objects.filter(pk=reglement.pk, famille=Document.Famille.REGLEMENT_SPORTIF).exists()
    ):
        raise JeuRefuse(f"reglement : un texte de la famille « {Document.Famille.REGLEMENT_SPORTIF.label} »")
    return textes | {
        "ordre": donnees.ordre,
        "plateformes": plateformes,
        "pegi": donnees.pegi,
        "image": donnees.image,
        "logo": donnees.logo,
        "banniere": donnees.banniere,
        "reglement": reglement,
    }


def _verrouiller(jeu: Jeu) -> None:
    """Relit la ligne et la réserve jusqu'à la fin de la transaction.

    Sans cela, un objet périmé ou deux activations à la fois donneraient deux liens au même jeu.
    """
    jeu.refresh_from_db(from_queryset=Jeu.objects.select_for_update())


@transaction.atomic
def enregistrer_jeu(donnees: DonneesJeu, jeu: Jeu | None = None) -> Jeu:
    """Crée le jeu, jamais activé, ou le modifie ; ne touche ni à l'activation ni à l'ouverture."""
    valeurs = _valider(donnees)
    if jeu is None:
        jeu = Jeu(actif=False)
    else:
        _verrouiller(jeu)
        if jeu.ouvert_le is not None and valeurs["slug"] != jeu.slug:
            raise JeuRefuse("slug : l'adresse d'un jeu ouvert ne change plus")
    for champ, valeur in valeurs.items():
        setattr(jeu, champ, valeur)
    try:
        with transaction.atomic():
            jeu.save(update_fields=None if jeu.pk is None else list(valeurs))
    except IntegrityError as erreur:
        # Tout le reste est validé : seule une unicité peut manquer
        champ = "slug" if "(slug)" in str(erreur) else "code"
        raise JeuRefuse(f"{champ} : déjà pris par un autre jeu") from erreur
    return jeu


def _creer_lien_court(jeu: Jeu, code: str | None) -> None:
    cible = str(jeu.pk)
    if code is not None:
        creer_lien(PREFIXE, cible, code)
        return
    souhaite = code_souhaite(jeu.code)
    if souhaite is not None:
        try:
            creer_lien(PREFIXE, cible, souhaite)
            return
        except CodeDejaPris:
            pass
    creer_lien(PREFIXE, cible)


@transaction.atomic
def activer(jeu: Jeu, code: str | None = None) -> Jeu:
    """La première fois : ouvert_le et lien « g ». `code` choisit le code de ce lien ; il est ignoré ensuite.

    Un code choisi refusé (`CodeDejaPris`, `CodeInvalide`) n'active rien.
    """
    _verrouiller(jeu)
    if jeu.ouvert_le is None:
        _creer_lien_court(jeu, code)
        jeu.ouvert_le = timezone.now()
    jeu.actif = True
    jeu.save(update_fields=["actif", "ouvert_le"])
    return jeu


@transaction.atomic
def desactiver(jeu: Jeu) -> Jeu:
    """Le jeu quitte les listes ; sa page et son lien restent."""
    _verrouiller(jeu)
    jeu.actif = False
    jeu.save(update_fields=["actif"])
    return jeu
