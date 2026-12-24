"""Contrôle de la saisie du formulaire, seul à faire foi. Un code d'erreur par champ, tous rendus ensemble.

Pour chaque champ, dans cet ordre : type, rognage, présence, longueur, caractères, format. Aucune expression régulière
ne voit un texte dont la longueur n'a pas été contrôlée.
"""

import unicodedata
from collections.abc import Callable, Mapping
from dataclasses import dataclass

from django.core.exceptions import ValidationError
from django.core.validators import validate_email

from apps.contact.models import Objet

NOM_MAX = 120
COURRIEL_MAX = 254
MESSAGE_MIN = 20
MESSAGE_MAX = 2000
MEDIA_MAX = 120
PAGE_MAX = 300
LANGUES = ("fr", "en")

# Contrôles, substituts isolés (PostgreSQL et l'encodage les refusent) et séparateurs de ligne ou de paragraphe
CATEGORIES_REFUSEES = {"Cc", "Cs", "Zl", "Zp"}
INTERDITS_DANS_UNE_ADRESSE = set(' ,;<>"\\()')
# IDNA 2003 (la bibliothèque standard) les remplacerait par d'autres lettres : le domaine visé serait un autre
LETTRES_TRAHIES_PAR_IDNA = set("ßς")


@dataclass(frozen=True, kw_only=True)
class Saisie:
    objet: str
    nom: str
    courriel: str
    message: str
    media: str
    page_concernee: str
    langue: str


class SaisieRefusee(ValueError):
    """Un code par champ : obligatoire, trop_court, trop_long ou invalide."""

    def __init__(self, erreurs: dict[str, list[str]]) -> None:
        super().__init__("Saisie refusée")
        self.erreurs = erreurs


class _Refus(Exception):
    def __init__(self, code: str) -> None:
        self.code = code


def _texte(valeur: object, *, obligatoire: bool = True) -> str:
    """Chaîne rognée ; `None` vaut absent."""
    if valeur is None:
        valeur = ""
    if not isinstance(valeur, str):
        raise _Refus("invalide")
    valeur = valeur.strip()
    if obligatoire and not valeur:
        raise _Refus("obligatoire")
    return valeur


def _borner(valeur: str, maximum: int, minimum: int = 0) -> None:
    if len(valeur) > maximum:
        raise _Refus("trop_long")
    if len(valeur) < minimum:
        raise _Refus("trop_court")


def _controler_caracteres(valeur: str, permis: str = "") -> None:
    if any(unicodedata.category(c) in CATEGORIES_REFUSEES and c not in permis for c in valeur):
        raise _Refus("invalide")


def _ligne(valeur: object, maximum: int, *, obligatoire: bool = True) -> str:
    texte = _texte(valeur, obligatoire=obligatoire)
    _borner(texte, maximum)
    _controler_caracteres(texte)
    return texte


def _choix(valeur: object, permis: tuple[str, ...] | list[str]) -> str:
    texte = _texte(valeur)
    if texte not in permis:
        raise _Refus("invalide")
    return texte


def _domaine_envoye(domaine: str) -> str:
    """Forme que l'envoi emploie vraiment : IDNA efface ou replie des caractères, et ignore la casse."""
    if LETTRES_TRAHIES_PAR_IDNA & set(domaine.lower()):
        raise _Refus("invalide")
    try:
        return domaine.encode("idna").decode("ascii").lower()
    except UnicodeError as erreur:
        raise _Refus("invalide") from erreur


def _courriel(valeur: object) -> str:
    """Adresse au domaine normalisé : c'est elle qui est enregistrée, comptée et servie à l'envoi."""
    locale, arobase, domaine = _ligne(valeur, COURRIEL_MAX).rpartition("@")
    # Partie locale ASCII, donc sans caractère invisible ni de compatibilité : accentuée, l'envoi SMTP lèverait
    if not arobase or not locale.isascii():
        raise _Refus("invalide")
    domaine = _domaine_envoye(domaine)
    adresse = f"{locale}@{domaine}"
    _borner(adresse, COURRIEL_MAX)
    # Ni machine locale ni adresse IP : la route ne fait pas écrire le relais à l'intérieur du réseau
    if INTERDITS_DANS_UNE_ADRESSE & set(adresse) or "." not in domaine or domaine.startswith("["):
        raise _Refus("invalide")
    try:
        validate_email(adresse)
    except ValidationError as erreur:
        raise _Refus("invalide") from erreur
    return adresse


def _message(valeur: object) -> str:
    # Les fins de ligne sont ramenées à « \n » avant de compter
    texte = _texte(valeur).replace("\r\n", "\n").replace("\r", "\n")
    _borner(texte, MESSAGE_MAX, MESSAGE_MIN)
    _controler_caracteres(texte, permis="\n\t")
    return texte


def _accord(valeur: object) -> str:
    if valeur is None or valeur is False:
        raise _Refus("obligatoire")
    if valeur is not True:
        raise _Refus("invalide")
    return ""


def valider(donnees: Mapping[str, object]) -> Saisie:
    erreurs: dict[str, list[str]] = {}

    def lire(champ: str, controle: Callable[[object], str]) -> str:
        try:
            return controle(donnees.get(champ))
        except _Refus as refus:
            erreurs[champ] = [refus.code]
            return ""

    objet = lire("objet", lambda v: _choix(v, Objet.values))
    nom = lire("nom", lambda v: _ligne(v, NOM_MAX))
    courriel = lire("courriel", _courriel)
    message = lire("message", _message)
    # Un champ hors de son objet est ignoré, sans contrôle
    media = lire("media", lambda v: _ligne(v, MEDIA_MAX)) if objet == Objet.PRESSE else ""
    page = ""
    if objet == Objet.SIGNALEMENT:
        page = lire("page_concernee", lambda v: _ligne(v, PAGE_MAX, obligatoire=False))
    lire("accord", _accord)
    langue = lire("langue", lambda v: _choix(v, LANGUES))

    if erreurs:
        raise SaisieRefusee(erreurs)
    return Saisie(
        objet=objet,
        nom=nom,
        courriel=courriel,
        message=message,
        media=media,
        page_concernee=page,
        langue=langue,
    )
