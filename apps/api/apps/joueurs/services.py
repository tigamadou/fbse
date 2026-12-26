"""Seule porte d'écriture des joueurs : tout est validé avant d'écrire."""

from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from datetime import date
from typing import cast

import psycopg
from django.db import IntegrityError, transaction
from django.utils import timezone
from django.utils.text import slugify

from apps.actualites.blocs import ArticleRefuse, verifier_sans_balise
from apps.federation.models import Departement
from apps.images.models import Image
from apps.jeux.models import Jeu
from apps.joueurs.liens import PREFIXE, code_souhaite
from apps.joueurs.models import JeuDuJoueur, Joueur
from apps.liens.services import CodeDejaPris, creer_lien

PSEUDO_MAX = 40
NOM_MAX = 60
# Le champ en compte 60 : la marge reçoit le numéro des homonymes
RACINE_MAX = 50
GAMERTAGS_MAX, PLATEFORME_MAX, IDENTIFIANT_MAX = 6, 30, 40
LONGUEURS_GAMERTAG = {"plateforme": PLATEFORME_MAX, "identifiant": IDENTIFIANT_MAX}
REFUS = {"joueurs_joueur_slug_key": "pseudo : adresse prise au même instant, recommencer"}


class JoueurRefuse(Exception):
    """Contenu qui ne convient pas ; le message nomme le champ."""


@dataclass(frozen=True, kw_only=True)
class DonneesJoueur:
    pseudo: str
    # Sans défaut : l'appelant décide
    mineur: bool
    # Sans défaut : une réécriture ne démasque personne par oubli
    masque: bool
    image: Image | None = None
    departement: str = ""
    jeux: Sequence[Jeu] = ()
    gamertags: Sequence[object] = ()
    # None : aujourd'hui à la création, inchangée ensuite
    depuis: date | None = None
    # Une réécriture sans eux efface le nom
    prenom: str = ""
    nom: str = ""


def contrainte(erreur: IntegrityError) -> str:
    """Nom de la contrainte violée."""
    return cast(psycopg.Error, erreur.__cause__).diag.constraint_name or ""


def motif_du_refus(erreur: IntegrityError, motifs: Mapping[str, str]) -> str:
    """Le refus prévu pour la contrainte violée ; toute autre erreur repart telle quelle."""
    motif = motifs.get(contrainte(erreur))
    if motif is None:
        raise erreur
    return motif


def _texte(champ: str, valeur: str, maximum: int) -> str:
    valeur = valeur.strip()
    if not valeur:
        raise JoueurRefuse(f"{champ} : obligatoire")
    if len(valeur) > maximum:
        raise JoueurRefuse(f"{champ} : {maximum} caractères au plus")
    try:
        verifier_sans_balise(valeur)
    except ArticleRefuse as refus:
        raise JoueurRefuse(f"{champ} : {refus}") from refus
    return valeur


def _noms(prenom: str, nom: str, mineur: bool) -> tuple[str, str]:
    """Les deux ou aucun ; aucun pour un joueur marqué mineur."""
    prenom, nom = (
        _texte(champ, valeur, NOM_MAX) if valeur.strip() else ""
        for champ, valeur in (("prenom", prenom), ("nom", nom))
    )
    if nom and not prenom:
        raise JoueurRefuse("prenom : obligatoire avec un nom")
    if prenom and not nom:
        raise JoueurRefuse("nom : obligatoire avec un prénom")
    if mineur and nom:
        raise JoueurRefuse("nom : un joueur marqué mineur n'a ni prénom ni nom")
    return prenom, nom


def _gamertags(valeur: object) -> list[dict[str, str]]:
    if not isinstance(valeur, list | tuple):
        raise JoueurRefuse("gamertags : une liste est attendue")
    if len(valeur) > GAMERTAGS_MAX:
        raise JoueurRefuse(f"gamertags : {GAMERTAGS_MAX} au plus")
    gamertags = []
    for element in valeur:
        if not isinstance(element, dict) or set(element) != set(LONGUEURS_GAMERTAG):
            raise JoueurRefuse("gamertags : chacun compte une plateforme et un identifiant")
        if not all(isinstance(texte, str) for texte in element.values()):
            raise JoueurRefuse("gamertags : des textes sont attendus")
        try:
            gamertags.append({cle: _texte(cle, element[cle], maximum) for cle, maximum in LONGUEURS_GAMERTAG.items()})
        except JoueurRefuse as refus:
            raise JoueurRefuse(f"gamertags : {refus}") from refus
    return gamertags


def _slug_libre(pseudo: str) -> str:
    # Coupée après slugify, qui peut allonger un texte
    racine = slugify(pseudo)[:RACINE_MAX].rstrip("-") or "joueur"
    slug, numero = racine, 1
    while Joueur.objects.filter(slug=slug).exists():
        numero += 1
        slug = f"{racine}-{numero}"
    return slug


def creer_lien_court(prefixe: str, cible: str, souhaite: str | None) -> None:
    """Le code `souhaite` s'il est libre, sinon un code tiré au sort."""
    if souhaite is not None:
        try:
            creer_lien(prefixe, cible, souhaite)
            return
        except CodeDejaPris:
            pass
    creer_lien(prefixe, cible)


def _verrouiller(joueur: Joueur) -> None:
    """Relit la ligne et la réserve : sans cela, enregistrer un objet périmé recréerait un joueur supprimé."""
    try:
        joueur.refresh_from_db(from_queryset=Joueur.objects.select_for_update())
    except Joueur.DoesNotExist as absent:
        raise JoueurRefuse("joueur : n'existe plus") from absent


@transaction.atomic
def enregistrer_joueur(donnees: DonneesJoueur, joueur: Joueur | None = None) -> Joueur:
    """Crée ou remplace un joueur et la liste de ses jeux. Son adresse est fixée à la création, comme son lien court."""
    pseudo = _texte("pseudo", donnees.pseudo, PSEUDO_MAX)
    prenom, nom = _noms(donnees.prenom, donnees.nom, donnees.mineur)
    if donnees.departement and donnees.departement not in Departement.values:
        raise JoueurRefuse("departement : inconnu")
    if len({jeu.pk for jeu in donnees.jeux}) != len(donnees.jeux):
        raise JoueurRefuse("jeux : le même jeu deux fois")
    gamertags = _gamertags(donnees.gamertags)
    if donnees.depuis is not None and donnees.depuis > timezone.localdate():
        raise JoueurRefuse("depuis : dans le futur")

    creation = joueur is None
    if joueur is None:
        joueur = Joueur(slug=_slug_libre(pseudo))
    else:
        _verrouiller(joueur)
    joueur.pseudo, joueur.mineur, joueur.masque = pseudo, donnees.mineur, donnees.masque
    joueur.prenom, joueur.nom = prenom, nom
    joueur.image, joueur.departement, joueur.gamertags = donnees.image, donnees.departement, gamertags
    if donnees.depuis is not None:
        joueur.depuis = donnees.depuis
    try:
        with transaction.atomic():
            joueur.save()
    except IntegrityError as erreur:
        raise JoueurRefuse(motif_du_refus(erreur, REFUS)) from erreur

    if not creation:
        JeuDuJoueur.objects.filter(joueur=joueur).delete()
    JeuDuJoueur.objects.bulk_create(
        [JeuDuJoueur(joueur=joueur, jeu=jeu, ordre=ordre) for ordre, jeu in enumerate(donnees.jeux)]
    )
    if creation:
        creer_lien_court(PREFIXE, str(joueur.pk), code_souhaite(joueur.slug))
    return joueur
