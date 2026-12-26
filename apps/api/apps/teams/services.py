"""Seule porte d'écriture des teams et des passages : tout est validé avant d'écrire."""

import re
from collections.abc import Sequence
from dataclasses import dataclass
from datetime import date

from django.db import IntegrityError, transaction
from django.db.models import Max
from django.utils import timezone
from django.utils.text import slugify

from apps.actualites.blocs import ArticleRefuse, verifier_sans_balise
from apps.associations.models import Association
from apps.federation.models import Departement
from apps.images.models import Image
from apps.jeux.models import Jeu
from apps.joueurs.liens import code_souhaite
from apps.joueurs.models import JeuDuJoueur, Joueur
from apps.joueurs.services import creer_lien_court, motif_du_refus
from apps.teams.liens import PREFIXE
from apps.teams.models import JeuDeLaTeam, Passage, Team

NOM_MAX = VILLE_MAX = 60
# Le champ en compte 80 : la marge reçoit le numéro des homonymes
RACINE_MAX = 70
FORME_TAG_SAISI = re.compile(r"[A-Za-z0-9]{2,5}")

REFUS_TEAM = {
    "teams_tag_unique": "tag : déjà pris par une autre team",
    "teams_team_slug_key": "nom : adresse prise au même instant, recommencer",
}
REFUS_PASSAGE = {
    "teams_un_capitaine": "capitaine : cette team a déjà un capitaine actuel pour ce jeu",
    "teams_passages_sans_chevauchement": (
        "entree : chevauche un autre passage de ce joueur au même rôle et au même jeu"
    ),
}


class TeamRefusee(Exception):
    """Message affichable, préfixé du champ ; rien n'est écrit."""


class PassageRefuse(Exception):
    """Message affichable, préfixé du champ ; rien n'est écrit."""


@dataclass(frozen=True, kw_only=True)
class DonneesTeam:
    nom: str
    tag: str
    ville: str
    departement: str
    jeux: Sequence[Jeu] = ()
    creation: date | None = None
    association: Association | None = None
    logo: Image | None = None


@dataclass(frozen=True, kw_only=True)
class DonneesPassage:
    team: Team
    joueur: Joueur
    role: str
    entree: date
    sortie: date | None = None
    jeu: Jeu | None = None
    capitaine: bool = False


def _texte(champ: str, valeur: str, maximum: int) -> str:
    valeur = valeur.strip()
    if not valeur:
        raise TeamRefusee(f"{champ} : obligatoire")
    if len(valeur) > maximum:
        raise TeamRefusee(f"{champ} : {maximum} caractères au plus")
    try:
        verifier_sans_balise(valeur)
    except ArticleRefuse as refus:
        raise TeamRefusee(f"{champ} : {refus}") from refus
    return valeur


def _mois_courant() -> date:
    return timezone.localdate().replace(day=1)


def _slug_libre(nom: str) -> str:
    # Coupée après slugify, qui peut allonger un texte
    racine = slugify(nom)[:RACINE_MAX].rstrip("-") or "team"
    slug, numero = racine, 1
    while Team.objects.filter(slug=slug).exists():
        numero += 1
        slug = f"{racine}-{numero}"
    return slug


@transaction.atomic
def enregistrer_team(donnees: DonneesTeam, team: Team | None = None) -> Team:
    """Crée ou remplace une team et la liste de ses jeux. Son adresse est fixée à la création, comme son lien court."""
    nom = _texte("nom", donnees.nom, NOM_MAX)
    ville = _texte("ville", donnees.ville, VILLE_MAX)
    # Forme vérifiée avant la mise en capitales : le signe Kelvin n'est pas un « K »
    if not FORME_TAG_SAISI.fullmatch(donnees.tag):
        raise TeamRefusee("tag : 2 à 5 lettres ou chiffres sans accent")
    if donnees.departement not in Departement.values:
        raise TeamRefusee("departement : obligatoire, parmi les douze")
    jeux = {jeu.pk for jeu in donnees.jeux}
    if len(jeux) != len(donnees.jeux):
        raise TeamRefusee("jeux : le même jeu deux fois")
    creation = None if donnees.creation is None else donnees.creation.replace(day=1)
    if creation is not None and creation > _mois_courant():
        raise TeamRefusee("creation : dans le futur")

    nouvelle = team is None
    if team is None:
        team = Team(slug=_slug_libre(nom))
    else:
        try:
            team.refresh_from_db(from_queryset=Team.objects.select_for_update())
        except Team.DoesNotExist as absente:
            raise TeamRefusee("team : n'existe plus") from absente
        if team.passages.filter(sortie=None, jeu__isnull=False).exclude(jeu__in=jeux).exists():
            raise TeamRefusee("jeux : un passage actuel emploie un jeu retiré de la liste")

    team.nom, team.tag, team.ville = nom, donnees.tag.upper(), ville
    team.departement, team.creation = donnees.departement, creation
    team.association, team.logo = donnees.association, donnees.logo
    try:
        with transaction.atomic():
            team.save()
    except IntegrityError as erreur:
        raise TeamRefusee(motif_du_refus(erreur, REFUS_TEAM)) from erreur

    if not nouvelle:
        JeuDeLaTeam.objects.filter(team=team).delete()
    JeuDeLaTeam.objects.bulk_create(
        [JeuDeLaTeam(team=team, jeu=jeu, ordre=ordre) for ordre, jeu in enumerate(donnees.jeux)]
    )
    if nouvelle:
        creer_lien_court(PREFIXE, str(team.pk), code_souhaite(team.tag))
    return team


def _ajouter_au_joueur(joueur: Joueur, jeu: Jeu) -> None:
    """En fin de liste, s'il y manque. La ligne du joueur est déjà réservée."""
    liste = JeuDuJoueur.objects.filter(joueur=joueur)
    if liste.filter(jeu=jeu).exists():
        return
    dernier = liste.aggregate(dernier=Max("ordre"))["dernier"]
    JeuDuJoueur.objects.create(joueur=joueur, jeu=jeu, ordre=0 if dernier is None else dernier + 1)


@transaction.atomic
def enregistrer_passage(donnees: DonneesPassage, passage: Passage | None = None) -> Passage:
    """Crée ou remplace un passage. Son jeu rejoint la liste de ceux du joueur."""
    if donnees.role not in Passage.Role.values:
        raise PassageRefuse("role : inconnu")
    if donnees.role == Passage.Role.JOUEUR and donnees.jeu is None:
        raise PassageRefuse("jeu : obligatoire pour un joueur")
    if donnees.capitaine and donnees.role != Passage.Role.JOUEUR:
        raise PassageRefuse("capitaine : réservé à un joueur")
    entree = donnees.entree.replace(day=1)
    sortie = None if donnees.sortie is None else donnees.sortie.replace(day=1)
    if entree > _mois_courant():
        raise PassageRefuse("entree : dans le futur")
    if sortie is not None:
        if sortie > _mois_courant():
            raise PassageRefuse("sortie : dans le futur")
        if sortie < entree:
            raise PassageRefuse("sortie : avant l'entrée")

    # Verrous toujours pris dans cet ordre : team, joueur, passage
    team = Team.objects.select_for_update().filter(pk=donnees.team.pk).first()
    if team is None:
        raise PassageRefuse("team : n'existe plus")
    joueur = Joueur.objects.select_for_update().filter(pk=donnees.joueur.pk).first()
    if joueur is None:
        raise PassageRefuse("joueur : n'existe plus")
    if passage is None:
        passage = Passage()
    else:
        try:
            passage.refresh_from_db(from_queryset=Passage.objects.select_for_update())
        except Passage.DoesNotExist as absent:
            raise PassageRefuse("passage : n'existe plus") from absent

    jeu = donnees.jeu
    if sortie is None and jeu is not None and not JeuDeLaTeam.objects.filter(team=team, jeu=jeu).exists():
        raise PassageRefuse("jeu : la team ne joue pas à ce jeu")
    passage.team, passage.joueur, passage.role = team, joueur, donnees.role
    passage.jeu, passage.capitaine, passage.entree, passage.sortie = jeu, donnees.capitaine, entree, sortie
    try:
        with transaction.atomic():
            passage.save()
    except IntegrityError as erreur:
        raise PassageRefuse(motif_du_refus(erreur, REFUS_PASSAGE)) from erreur

    if jeu is not None:
        _ajouter_au_joueur(joueur, jeu)
    return passage


@transaction.atomic
def supprimer_passage(passage: Passage) -> None:
    """Corrige une erreur de saisie ; un départ pose une sortie."""
    supprimes, _ = Passage.objects.filter(pk=passage.pk).delete()
    if not supprimes:
        raise PassageRefuse("passage : n'existe plus")
