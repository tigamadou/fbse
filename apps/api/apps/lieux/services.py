"""Seule porte d'écriture des lieux : tout est validé avant d'écrire."""

from collections.abc import Sequence
from dataclasses import dataclass
from datetime import date

from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError, transaction
from django.utils import timezone
from django.utils.text import slugify

from apps.actualites.blocs import ArticleRefuse, verifier_sans_balise
from apps.contact.services import TELEPHONE
from apps.federation.models import Departement
from apps.images.models import Image
from apps.joueurs.liens import code_souhaite
from apps.joueurs.services import creer_lien_court, motif_du_refus
from apps.lieux.liens import PREFIXE
from apps.lieux.models import Lieu, PhotoDeLieu

NOM_MAX = 80
VILLE_MAX = 60
TEXTE_MAX = 160
TELEPHONE_MAX = 30
COURRIEL_MAX = 254
NOMBRE_MAX = 100_000
PHOTOS_MAX = 12
# Le champ en compte 100 : la marge reçoit le numéro des homonymes
RACINE_MAX = 90
# Le Bénin, avec une marge
LATITUDES = (6.0, 12.5)
LONGITUDES = (0.7, 3.9)

TEXTES_FACULTATIFS = (
    "detail_postes_fr",
    "detail_postes_en",
    "precision_equipements_fr",
    "precision_equipements_en",
    "connexion_fr",
    "connexion_en",
    "accessibilite_fr",
    "accessibilite_en",
    "horaires_fr",
    "horaires_en",
)

CONTACT = ("responsable_nom", "responsable_telephone", "responsable_courriel")

REFUS_LIEU = {"lieux_lieu_slug_key": "nom : adresse prise au même instant, recommencer"}


class LieuRefuse(ValueError):
    """Message affichable, préfixé du champ ; rien n'est écrit."""


@dataclass(frozen=True, kw_only=True)
class DonneesPhoto:
    image: Image
    description_fr: str
    description_en: str = ""


@dataclass(frozen=True, kw_only=True)
class DonneesLieu:
    nom: str
    adresse: str
    ville: str
    departement: str
    publie: bool = True
    latitude: float | None = None
    longitude: float | None = None
    homologue: bool = False
    capacite: int | None = None
    postes: int | None = None
    equipements: Sequence[str] = ()
    detail_postes_fr: str = ""
    detail_postes_en: str = ""
    precision_equipements_fr: str = ""
    precision_equipements_en: str = ""
    connexion_fr: str = ""
    connexion_en: str = ""
    accessibilite_fr: str = ""
    accessibilite_en: str = ""
    horaires_fr: str = ""
    horaires_en: str = ""
    responsable_nom: str = ""
    responsable_telephone: str = ""
    responsable_courriel: str = ""
    accord_le: date | None = None
    accueille_tournois: bool = True
    photos: Sequence[DonneesPhoto] = ()
    # Code souhaité du lien « l » ; lu à la création seulement
    code: str | None = None


def _texte(champ: str, valeur: str, maximum: int, *, obligatoire: bool = False) -> str:
    valeur = valeur.strip()
    if obligatoire and not valeur:
        raise LieuRefuse(f"{champ} : obligatoire")
    if len(valeur) > maximum:
        raise LieuRefuse(f"{champ} : {maximum} caractères au plus")
    try:
        verifier_sans_balise(valeur)
    except ArticleRefuse as refus:
        raise LieuRefuse(f"{champ} : {refus}") from refus
    return valeur


def _nombre(champ: str, valeur: int | None) -> int | None:
    if valeur is not None and not 1 <= valeur <= NOMBRE_MAX:
        raise LieuRefuse(f"{champ} : de 1 à {NOMBRE_MAX}")
    return valeur


def _equipements(choisis: Sequence[str]) -> list[str]:
    if not set(choisis) <= set(Lieu.Equipement.values):
        raise LieuRefuse("equipements : valeur inconnue")
    if len(set(choisis)) != len(choisis):
        raise LieuRefuse("equipements : le même équipement deux fois")
    return [equipement for equipement in Lieu.Equipement.values if equipement in choisis]


def _verifier_position(latitude: float | None, longitude: float | None) -> None:
    if (latitude is None) != (longitude is None):
        raise LieuRefuse("latitude : la latitude et la longitude vont ensemble")
    for champ, valeur, (mini, maxi) in (("latitude", latitude, LATITUDES), ("longitude", longitude, LONGITUDES)):
        # Écrit ainsi pour refuser aussi « nan »
        if valeur is not None and not mini <= valeur <= maxi:
            raise LieuRefuse(f"{champ} : hors du Bénin")


def _responsable(donnees: DonneesLieu) -> dict[str, str]:
    """Les mêmes contrôles que les coordonnées de la fédération. Le refus ne recopie jamais la valeur."""
    nom = _texte("responsable_nom", donnees.responsable_nom, NOM_MAX)
    telephone = _texte("responsable_telephone", donnees.responsable_telephone, TELEPHONE_MAX)
    if not TELEPHONE.fullmatch(telephone):
        raise LieuRefuse("responsable_telephone : des chiffres et des espaces, avec « + » en tête au plus")
    courriel = _texte("responsable_courriel", donnees.responsable_courriel, COURRIEL_MAX)
    if courriel:
        try:
            validate_email(courriel)
        except ValidationError as refus:
            raise LieuRefuse("responsable_courriel : adresse e-mail invalide") from refus
    return {"responsable_nom": nom, "responsable_telephone": telephone, "responsable_courriel": courriel}


def _photos(donnees: Sequence[DonneesPhoto]) -> list[DonneesPhoto]:
    if len(donnees) > PHOTOS_MAX:
        raise LieuRefuse(f"photos : {PHOTOS_MAX} au plus")
    return [
        DonneesPhoto(
            image=photo.image,
            description_fr=_texte("description_fr", photo.description_fr, TEXTE_MAX, obligatoire=True),
            description_en=_texte("description_en", photo.description_en, TEXTE_MAX),
        )
        for photo in donnees
    ]


def _accord(donne: date | None, contact: Sequence[str], ancien: Lieu | None) -> date | None:
    """La date à enregistrer. L'accord vaut pour un contact précis : qu'il change, et l'ancienne date tombe."""
    if donne is None:
        return None
    # La même date avec un autre contact a été reportée par l'appelant : ce n'est pas un nouvel accord
    if (
        ancien is not None
        and donne == ancien.accord_le
        and list(contact) != [getattr(ancien, champ) for champ in CONTACT]
    ):
        return None
    if donne > timezone.localdate():
        raise LieuRefuse("accord_le : dans le futur")
    if not any(contact):
        raise LieuRefuse("accord_le : aucun contact")
    return donne


def _valeurs(donnees: DonneesLieu) -> dict[str, object]:
    """Les champs du lieu, contrôlés et nettoyés."""
    nom = _texte("nom", donnees.nom, NOM_MAX, obligatoire=True)
    adresse = _texte("adresse", donnees.adresse, TEXTE_MAX, obligatoire=True)
    ville = _texte("ville", " ".join(donnees.ville.split()), VILLE_MAX, obligatoire=True)
    if donnees.departement not in Departement.values:
        raise LieuRefuse("departement : obligatoire, parmi les douze")
    _verifier_position(donnees.latitude, donnees.longitude)
    return {
        "nom": nom,
        "adresse": adresse,
        "ville": ville,
        "departement": donnees.departement,
        "publie": donnees.publie,
        "latitude": donnees.latitude,
        "longitude": donnees.longitude,
        "homologue": donnees.homologue,
        "capacite": _nombre("capacite", donnees.capacite),
        "postes": _nombre("postes", donnees.postes),
        "equipements": _equipements(donnees.equipements),
        **{champ: _texte(champ, getattr(donnees, champ), TEXTE_MAX) for champ in TEXTES_FACULTATIFS},
        **_responsable(donnees),
        "accueille_tournois": donnees.accueille_tournois,
    }


def _slug_libre(nom: str) -> str:
    # Coupée après slugify, qui peut allonger un texte
    racine = slugify(nom)[:RACINE_MAX].rstrip("-") or "lieu"
    slug, numero = racine, 1
    while Lieu.objects.filter(slug=slug).exists():
        numero += 1
        slug = f"{racine}-{numero}"
    return slug


@transaction.atomic
def enregistrer_lieu(donnees: DonneesLieu, lieu: Lieu | None = None) -> Lieu:
    """Crée ou remplace un lieu. Son adresse est fixée à la création, comme son lien court."""
    valeurs = _valeurs(donnees)
    photos = _photos(donnees.photos)

    nouveau = lieu is None
    if lieu is None:
        lieu = Lieu(slug=_slug_libre(str(valeurs["nom"])))
    else:
        try:
            lieu.refresh_from_db(from_queryset=Lieu.objects.select_for_update())
        except Lieu.DoesNotExist as absent:
            raise LieuRefuse("lieu : n'existe plus") from absent

    # Avant d'affecter : les anciens contacts et la date sont ceux de la ligne verrouillée
    contact = [str(valeurs[champ]) for champ in CONTACT]
    lieu.accord_le = _accord(donnees.accord_le, contact, None if nouveau else lieu)
    for champ, valeur in valeurs.items():
        setattr(lieu, champ, valeur)
    try:
        with transaction.atomic():
            lieu.save()
    except IntegrityError as erreur:
        raise LieuRefuse(motif_du_refus(erreur, REFUS_LIEU)) from erreur

    if not nouveau:
        PhotoDeLieu.objects.filter(lieu=lieu).delete()
    PhotoDeLieu.objects.bulk_create(
        [
            PhotoDeLieu(
                lieu=lieu,
                image=photo.image,
                description_fr=photo.description_fr,
                description_en=photo.description_en,
                ordre=ordre,
            )
            for ordre, photo in enumerate(photos)
        ]
    )
    if nouveau:
        souhaite = None if donnees.code is None else code_souhaite(donnees.code)
        creer_lien_court(PREFIXE, str(lieu.pk), souhaite)
    return lieu
