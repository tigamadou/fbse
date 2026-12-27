"""Seule porte d'écriture des associations : tout est validé avant d'écrire."""

from dataclasses import dataclass

from django.core.exceptions import ValidationError
from django.core.validators import URLValidator, validate_email
from django.db import IntegrityError, transaction
from django.utils.text import slugify

from apps.actualites.blocs import ArticleRefuse, verifier_sans_balise
from apps.associations.models import Association
from apps.contact.services import TELEPHONE
from apps.federation.models import Departement
from apps.images.models import Image
from apps.joueurs.services import motif_du_refus

# Les longueurs du modèle
NOM_MAX, SIGLE_MAX, VILLE_MAX, PRESENTATION_MAX = 120, 8, 60, 600
TELEPHONE_MAX, COURRIEL_MAX, SITE_MAX = 30, 254, 200
# Le champ en compte 120 : la marge reçoit le numéro des homonymes
RACINE_MAX = 110
_adresse_web = URLValidator(schemes=["http", "https"])

REFUS = {"associations_association_slug_key": "nom : adresse prise au même instant, recommencer"}


class AssociationRefusee(ValueError):
    """Message « champ : raison » ; rien n'est écrit."""


@dataclass(frozen=True, kw_only=True)
class DonneesAssociation:
    nom: str
    sigle: str
    ville: str
    departement: str
    # Adresse souhaitée, lue à la création seulement ; vide : tirée du nom
    slug: str = ""
    publiee: bool = True
    presentation_fr: str = ""
    presentation_en: str = ""
    telephone: str = ""
    courriel: str = ""
    site: str = ""
    image: Image | None = None


def _texte(champ: str, valeur: str, maximum: int, *, obligatoire: bool = False) -> str:
    """Bords retirés, longueur bornée, ni balise ni caractère de contrôle."""
    valeur = valeur.strip()
    if obligatoire and not valeur:
        raise AssociationRefusee(f"{champ} : obligatoire")
    if len(valeur) > maximum:
        raise AssociationRefusee(f"{champ} : {maximum} caractères au plus")
    try:
        verifier_sans_balise(valeur)
    except ArticleRefuse as refus:
        raise AssociationRefusee(f"{champ} : {refus}") from refus
    return valeur


def _verifier_courriel(courriel: str) -> None:
    if not courriel:
        return
    try:
        validate_email(courriel)
    except ValidationError as refus:
        raise AssociationRefusee("courriel : adresse e-mail attendue") from refus


def _verifier_site(site: str) -> None:
    if not site:
        return
    try:
        _adresse_web(site)
    except ValidationError as refus:
        raise AssociationRefusee("site : adresse web attendue") from refus
    # La contrainte de la base distingue la casse, pas le validateur
    if not site.startswith(("http://", "https://")):
        raise AssociationRefusee("site : l'adresse commence par http:// ou https://")


def _slug_libre(souhait: str) -> str:
    # Coupée après slugify, qui peut allonger un texte
    racine = slugify(souhait)[:RACINE_MAX].rstrip("-") or "association"
    slug, numero = racine, 1
    while Association.objects.filter(slug=slug).exists():
        numero += 1
        slug = f"{racine}-{numero}"
    return slug


@transaction.atomic
def enregistrer_association(donnees: DonneesAssociation, association: Association | None = None) -> Association:
    """Crée ou remplace une association. Son adresse est fixée à la création."""
    nom = _texte("nom", donnees.nom, NOM_MAX, obligatoire=True)
    sigle = _texte("sigle", donnees.sigle, SIGLE_MAX, obligatoire=True)
    ville = " ".join(_texte("ville", donnees.ville, VILLE_MAX, obligatoire=True).split())
    if donnees.departement not in Departement.values:
        raise AssociationRefusee("departement : obligatoire, parmi les douze")
    presentation_fr = _texte("presentation_fr", donnees.presentation_fr, PRESENTATION_MAX)
    presentation_en = _texte("presentation_en", donnees.presentation_en, PRESENTATION_MAX)
    telephone = _texte("telephone", donnees.telephone, TELEPHONE_MAX)
    if not TELEPHONE.fullmatch(telephone):
        raise AssociationRefusee("telephone : des chiffres et des espaces, avec « + » en tête au plus")
    courriel = _texte("courriel", donnees.courriel, COURRIEL_MAX)
    _verifier_courriel(courriel)
    site = _texte("site", donnees.site, SITE_MAX)
    _verifier_site(site)

    if association is None:
        association = Association(slug=_slug_libre(donnees.slug or nom))
    else:
        try:
            association.refresh_from_db(from_queryset=Association.objects.select_for_update())
        except Association.DoesNotExist as absente:
            raise AssociationRefusee("association : n'existe plus") from absente

    association.nom, association.sigle, association.ville = nom, sigle, ville
    association.departement, association.publiee = donnees.departement, donnees.publiee
    association.presentation_fr, association.presentation_en = presentation_fr, presentation_en
    association.telephone, association.courriel, association.site = telephone, courriel, site
    association.image = donnees.image
    try:
        with transaction.atomic():
            association.save()
    except IntegrityError as erreur:
        raise AssociationRefusee(motif_du_refus(erreur, REFUS)) from erreur
    return association
