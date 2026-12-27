"""Création et résolution des liens courts. Un code créé n'est jamais modifié, supprimé ni réattribué."""

import logging
import re
import secrets
from enum import StrEnum

from django.db import IntegrityError, transaction

from apps.liens import registre
from apps.liens.contrat import Contenu, Indisponible
from apps.liens.externes import AdresseRefusee, Service, normaliser
from apps.liens.models import Lien

journal = logging.getLogger(__name__)

# Sans 0 o 1 l i, que l'on confond en les recopiant, ni tiret
ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789"
LONGUEUR = 4
ESSAIS = 10

# Vérifiées avant la mise en minuscules : le signe Kelvin deviendrait « k »
FORME_PREFIXE = re.compile(r"[A-Za-z]")
FORME_CODE = re.compile(r"[A-Za-z0-9-]{2,16}")
FORME_SERVICE = re.compile(r"[A-Za-z]{2}")
# Une seule barre en tête, ni barre inverse ni caractère de contrôle : la redirection ne quitte pas le site
FORME_PAGE = re.compile(r"/(?!/)[A-Za-z0-9._~\-/?=&%#]*")


class ErreurLien(Exception):
    pass


class PrefixeInconnu(ErreurLien):
    pass


class PrefixeInterdit(ErreurLien):
    pass


class CodeInvalide(ErreurLien):
    pass


class CodeDejaPris(ErreurLien):
    pass


class Absent(StrEnum):
    INTROUVABLE = "introuvable"
    SUPPRIME = "supprime"


def tirer_code() -> str:
    return "".join(secrets.choice(ALPHABET) for _ in range(LONGUEUR))


def creer_lien(prefixe: str, cible: str, code: str | None = None) -> Lien:
    """Nouveau lien vers `cible`, avec un code choisi ou tiré au sort. Redemander un code choisi rend le même lien."""
    if not 0 < len(cible) <= 64:
        raise ValueError("La cible d'un lien compte de 1 à 64 caractères")
    if registre.interdit(prefixe):
        raise PrefixeInterdit(prefixe)
    if registre.fournisseur(prefixe) is None:
        raise PrefixeInconnu(prefixe)
    if code is not None:
        if not FORME_CODE.fullmatch(code):
            raise CodeInvalide(code)
        code = code.lower()

    for _ in range(ESSAIS):
        essai = tirer_code() if code is None else code
        try:
            # Insertion d'abord : « lire puis écrire » laisserait passer deux demandes simultanées
            with transaction.atomic():
                return Lien.objects.create(prefixe=prefixe, code=essai, cible=cible)
        except IntegrityError:
            existant = Lien.objects.filter(prefixe=prefixe, code=essai).first()
            if existant is None:
                raise
            if code is not None:
                if existant.cible == cible:
                    return existant
                break
    raise CodeDejaPris(f"{prefixe}/{essai}")


def est_interne(page: str) -> bool:
    return FORME_PAGE.fullmatch(page) is not None


def resoudre(prefixe: str, code: str) -> tuple[Lien, Contenu] | Absent:
    """Le lien et son contenu publié. Un non publié ne se distingue pas d'un code inconnu."""
    if not (FORME_PREFIXE.fullmatch(prefixe) and FORME_CODE.fullmatch(code)):
        return Absent.INTROUVABLE
    prefixe = prefixe.lower()
    fournisseur = registre.fournisseur(prefixe)
    if fournisseur is None:
        return Absent.INTROUVABLE
    lien = Lien.objects.filter(prefixe=prefixe, code=code.lower()).first()
    if lien is None:
        return Absent.INTROUVABLE

    contenu: Contenu | Indisponible = fournisseur.trouver(lien.cible)
    if contenu is Indisponible.SUPPRIME:
        return Absent.SUPPRIME
    if contenu is Indisponible.NON_PUBLIE:
        return Absent.INTROUVABLE
    if not est_interne(contenu.page):
        journal.error("Lien %s : page non interne %r", lien, contenu.page)
        return Absent.INTROUVABLE
    return lien, contenu


def resoudre_service(prefixe: str, code: str, service: str) -> tuple[Lien, Contenu, Service, str] | Absent:
    """Le lien, son contenu publié et l'adresse normalisée du groupe. Elle ne sort que dans `Location`."""
    if not FORME_SERVICE.fullmatch(service) or service.lower() not in Service.values:
        return Absent.INTROUVABLE
    demande = Service(service.lower())
    resultat = resoudre(prefixe, code)
    if isinstance(resultat, Absent):
        return resultat

    lien, contenu = resultat
    joindre = getattr(registre.fournisseur(lien.prefixe), "joindre", None)
    adresse = None if joindre is None else joindre(lien.cible, demande.value)
    if adresse is None:
        return Absent.INTROUVABLE
    try:
        return lien, contenu, demande, normaliser(demande, adresse)
    except AdresseRefusee:
        # Sans l'adresse ni la trace de l'exception : elle peut porter un numéro
        journal.error("Lien %s, service %s : adresse refusée", lien, demande.value)
        return Absent.INTROUVABLE
