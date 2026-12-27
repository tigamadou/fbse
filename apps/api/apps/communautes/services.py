"""Seule porte d'écriture des communautés : tout est validé avant d'écrire."""

from collections.abc import Sequence
from dataclasses import dataclass
from datetime import date

from django.db import IntegrityError, transaction
from django.utils import timezone
from django.utils.text import slugify

from apps.actualites.blocs import ArticleRefuse, verifier_sans_balise
from apps.communautes.liens import PREFIXE, code_souhaite
from apps.communautes.models import Communaute, JeuDeLaCommunaute, LienDeJonction
from apps.federation.models import Departement
from apps.images.models import Image
from apps.jeux.models import Jeu
from apps.joueurs.services import creer_lien_court, motif_du_refus
from apps.liens.externes import AdresseRefusee, Service, normaliser
from apps.liens.models import Lien
from apps.lieux.models import Lieu

NOM_MAX = 80
SIGLE_MAX = 6
VILLE_MAX = 60
PRESENTATION_MAX = 600
PRECISION_MAX = 80
# Garde-fou de saisie, sous la limite de la colonne
MEMBRES_MAX = 10_000_000
# Le champ en compte 80 : la marge reçoit le numéro des homonymes
RACINE_MAX = 70

REFUS_COMMUNAUTE = {"communautes_communaute_slug_key": "nom : adresse prise au même instant, recommencer"}


class CommunauteRefusee(Exception):
    """Message affichable, préfixé du champ ; rien n'est écrit."""


@dataclass(frozen=True, kw_only=True)
class DonneesLien:
    service: str
    adresse: str
    precision_fr: str = ""
    precision_en: str = ""
    controle_le: date | None = None


@dataclass(frozen=True, kw_only=True)
class DonneesCommunaute:
    nom: str
    sigle: str
    # Le premier est celui que les cartes montrent
    jeux: Sequence[Jeu]
    ville: str = ""
    departement: str = ""
    type: str = "joueurs"
    presentation_fr: str = ""
    presentation_en: str = ""
    membres: int = 0
    creation: int | None = None
    lieu_habituel: Lieu | None = None
    liens: Sequence[DonneesLien] = ()
    image: Image | None = None
    publiee: bool = True


def _texte(champ: str, valeur: str, maximum: int, *, obligatoire: bool = False) -> str:
    """Bords retirés, longueur bornée, ni balise ni caractère de contrôle."""
    valeur = valeur.strip()
    if obligatoire and not valeur:
        raise CommunauteRefusee(f"{champ} : obligatoire")
    if len(valeur) > maximum:
        raise CommunauteRefusee(f"{champ} : {maximum} caractères au plus")
    try:
        verifier_sans_balise(valeur)
    except ArticleRefuse as refus:
        raise CommunauteRefusee(f"{champ} : {refus}") from refus
    return valeur


def _bilingue(champ: str, fr: str, en: str, maximum: int) -> tuple[str, str]:
    fr = _texte(f"{champ}_fr", fr, maximum)
    en = _texte(f"{champ}_en", en, maximum)
    if en and not fr:
        raise CommunauteRefusee(f"{champ}_en : le français est requis")
    return fr, en


def _valeurs(donnees: DonneesCommunaute) -> dict[str, object]:
    """Les champs de la communauté, contrôlés et nettoyés."""
    nom = _texte("nom", donnees.nom, NOM_MAX, obligatoire=True)
    sigle = _texte("sigle", donnees.sigle, SIGLE_MAX, obligatoire=True)
    ville = _texte("ville", " ".join(donnees.ville.split()), VILLE_MAX)
    if donnees.departement and donnees.departement not in Departement.values:
        raise CommunauteRefusee("departement : inconnu")
    if ville and not donnees.departement:
        raise CommunauteRefusee("departement : obligatoire avec une ville")
    if donnees.departement and not ville:
        raise CommunauteRefusee("ville : obligatoire avec un département")
    if donnees.type not in Communaute.Type.values:
        raise CommunauteRefusee("type : inconnu")
    presentation_fr, presentation_en = _bilingue(
        "presentation", donnees.presentation_fr, donnees.presentation_en, PRESENTATION_MAX
    )
    if not 0 <= donnees.membres <= MEMBRES_MAX:
        raise CommunauteRefusee(f"membres : de 0 à {MEMBRES_MAX}")
    if donnees.creation is not None and not 1 <= donnees.creation <= timezone.localdate().year:
        raise CommunauteRefusee("creation : une année passée ou en cours")
    return {
        "nom": nom,
        "sigle": sigle,
        "ville": ville,
        "departement": donnees.departement,
        "type": donnees.type,
        "presentation_fr": presentation_fr,
        "presentation_en": presentation_en,
        "membres": donnees.membres,
        "creation": donnees.creation,
        "lieu_habituel": donnees.lieu_habituel,
        "image": donnees.image,
        "publiee": donnees.publiee,
    }


def _jeux(jeux: Sequence[Jeu]) -> list[Jeu]:
    if not jeux:
        raise CommunauteRefusee("jeux : au moins un")
    if len({jeu.pk for jeu in jeux}) != len(jeux):
        raise CommunauteRefusee("jeux : le même jeu deux fois")
    return list(jeux)


def _lien(donnees: DonneesLien) -> DonneesLien:
    """L'adresse rendue est celle que « normaliser » reconstruit : la saisie n'est jamais enregistrée."""
    if donnees.service not in Service.values:
        raise CommunauteRefusee("liens : plateforme inconnue")
    try:
        adresse = normaliser(donnees.service, donnees.adresse)
    except AdresseRefusee as refus:
        raise CommunauteRefusee(f"liens : {refus}") from refus
    if donnees.controle_le is not None and donnees.controle_le > timezone.localdate():
        raise CommunauteRefusee("liens : dernier contrôle dans le futur")
    precision_fr, precision_en = _bilingue("precision", donnees.precision_fr, donnees.precision_en, PRECISION_MAX)
    return DonneesLien(
        service=donnees.service,
        adresse=adresse,
        precision_fr=precision_fr,
        precision_en=precision_en,
        controle_le=donnees.controle_le,
    )


def _liens(liens: Sequence[DonneesLien]) -> list[DonneesLien]:
    valides = [_lien(donnees) for donnees in liens]
    if len({lien.service for lien in valides}) != len(valides):
        raise CommunauteRefusee("liens : un seul par plateforme")
    return valides


def _slug_libre(nom: str) -> str:
    # Coupée après slugify, qui peut allonger un texte
    racine = slugify(nom)[:RACINE_MAX].rstrip("-") or "communaute"
    slug, numero = racine, 1
    while Communaute.objects.filter(slug=slug).exists():
        numero += 1
        slug = f"{racine}-{numero}"
    return slug


def _remplacer(communaute: Communaute, jeux: Sequence[Jeu], liens: Sequence[DonneesLien]) -> None:
    anciennes = dict(LienDeJonction.objects.filter(communaute=communaute).values_list("service", "adresse"))
    JeuDeLaCommunaute.objects.filter(communaute=communaute).delete()
    LienDeJonction.objects.filter(communaute=communaute).delete()
    JeuDeLaCommunaute.objects.bulk_create(
        [JeuDeLaCommunaute(communaute=communaute, jeu=jeu, ordre=ordre) for ordre, jeu in enumerate(jeux)]
    )
    LienDeJonction.objects.bulk_create(
        [
            LienDeJonction(
                communaute=communaute,
                service=lien.service,
                adresse=lien.adresse,
                precision_fr=lien.precision_fr,
                precision_en=lien.precision_en,
                # Une adresse qui change n'a pas été contrôlée : la dater est une seconde écriture
                controle_le=lien.controle_le if anciennes.get(lien.service, lien.adresse) == lien.adresse else None,
                ordre=ordre,
            )
            for ordre, lien in enumerate(liens)
        ]
    )
    # Les préchargements d'avant le remplacement répondraient encore
    getattr(communaute, "_prefetched_objects_cache", {}).clear()
    communaute.__dict__.pop("liens_controles", None)


@transaction.atomic
def enregistrer_communaute(donnees: DonneesCommunaute, communaute: Communaute | None = None) -> Communaute:
    """Crée ou remplace une communauté, ses jeux et ses liens. Son adresse et son lien court « k » sont fixés à la
    création.
    """
    valeurs = _valeurs(donnees)
    jeux = _jeux(donnees.jeux)
    liens = _liens(donnees.liens)

    if communaute is None:
        communaute = Communaute(slug=_slug_libre(str(valeurs["nom"])))
    else:
        try:
            communaute.refresh_from_db(from_queryset=Communaute.objects.select_for_update())
        except Communaute.DoesNotExist as absente:
            raise CommunauteRefusee("communaute : n'existe plus") from absente

    for champ, valeur in valeurs.items():
        setattr(communaute, champ, valeur)
    try:
        with transaction.atomic():
            communaute.save()
    except IntegrityError as erreur:
        raise CommunauteRefusee(motif_du_refus(erreur, REFUS_COMMUNAUTE)) from erreur

    _remplacer(communaute, jeux, liens)
    # S'il manque : une ligne reprise par la migration n'en a pas encore
    if not Lien.objects.filter(prefixe=PREFIXE, cible=str(communaute.pk)).exists():
        creer_lien_court(PREFIXE, str(communaute.pk), code_souhaite(communaute.sigle))
    return communaute
