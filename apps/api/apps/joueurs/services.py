"""Seule porte d'écriture des joueurs : tout est validé avant d'écrire."""

from dataclasses import dataclass

from django.db import transaction
from django.utils.text import slugify

from apps.actualites.blocs import ArticleRefuse, verifier_sans_balise
from apps.images.models import Image
from apps.joueurs.models import Joueur

PSEUDO_MAX = 40


class JoueurRefuse(Exception):
    """Contenu qui ne convient pas ; le message nomme le champ."""


@dataclass(frozen=True, kw_only=True)
class DonneesJoueur:
    pseudo: str
    # Sans défaut : l'appelant décide
    mineur: bool
    image: Image | None = None


def _pseudo(valeur: str) -> str:
    pseudo = valeur.strip()
    if not pseudo:
        raise JoueurRefuse("pseudo : obligatoire")
    if len(pseudo) > PSEUDO_MAX:
        raise JoueurRefuse(f"pseudo : {PSEUDO_MAX} caractères au plus")
    try:
        verifier_sans_balise(pseudo)
    except ArticleRefuse as refus:
        raise JoueurRefuse(f"pseudo : {refus}") from refus
    return pseudo


def _slug_libre(pseudo: str) -> str:
    racine = slugify(pseudo) or "joueur"
    slug, numero = racine, 1
    while Joueur.objects.filter(slug=slug).exists():
        numero += 1
        slug = f"{racine}-{numero}"
    return slug


@transaction.atomic
def enregistrer_joueur(donnees: DonneesJoueur, joueur: Joueur | None = None) -> Joueur:
    """Crée ou remplace un joueur. Son adresse est fixée à la création."""
    pseudo = _pseudo(donnees.pseudo)
    if joueur is None:
        joueur = Joueur(slug=_slug_libre(pseudo))
    # Ligne réservée : sans cela, enregistrer un objet périmé recréerait un joueur supprimé.
    # `_state.adding` et non `pk` : `delete()` vide la clé de l'objet supprimé
    elif not joueur._state.adding and not Joueur.objects.select_for_update().filter(pk=joueur.pk):
        raise JoueurRefuse("joueur : n'existe plus")
    joueur.pseudo, joueur.mineur, joueur.image = pseudo, donnees.mineur, donnees.image
    joueur.save()
    return joueur
