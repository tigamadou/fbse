"""Écriture d'un partenaire : tout est vérifié avant d'écrire, un refus ne change rien."""

from dataclasses import dataclass, replace

from django.core.exceptions import ValidationError
from django.core.validators import URLValidator
from django.db import transaction

from apps.actualites.blocs import ArticleRefuse, verifier_sans_balise
from apps.images.models import Image
from apps.partenaires.models import Partenaire

ORDRE_MAX = 32767
_adresse_web = URLValidator(schemes=["http", "https"])


class PartenaireRefuse(ValueError):
    """Contenu qui ne convient pas ; le message commence par le nom du champ."""


@dataclass(frozen=True, kw_only=True)
class DonneesPartenaire:
    nom: str
    niveau: str = "officiels"
    description_fr: str = ""
    description_en: str = ""
    lien: str = ""
    ordre: int = 0
    image: Image | None = None


def _verifier_texte(champ: str, texte: str, maximum: int) -> None:
    if len(texte) > maximum:
        raise PartenaireRefuse(f"{champ} : {maximum} caractères au plus")
    try:
        verifier_sans_balise(texte)
    except ArticleRefuse as refus:
        raise PartenaireRefuse(f"{champ} : {refus}") from refus


def _verifier_lien(lien: str) -> None:
    if not lien:
        return
    _verifier_texte("lien", lien, 200)
    try:
        _adresse_web(lien)
    except ValidationError as refus:
        raise PartenaireRefuse("lien : adresse web attendue") from refus
    # La contrainte de la base distingue la casse, pas le validateur
    if not lien.startswith(("http://", "https://")):
        raise PartenaireRefuse("lien : l'adresse commence par http:// ou https://")


@transaction.atomic
def enregistrer_partenaire(donnees: DonneesPartenaire, partenaire: Partenaire | None = None) -> Partenaire:
    """Crée le partenaire, ou remplace le contenu de celui qui est donné."""
    donnees = replace(
        donnees,
        nom=donnees.nom.strip(),
        description_fr=donnees.description_fr.strip(),
        description_en=donnees.description_en.strip(),
        lien=donnees.lien.strip(),
    )
    partenaire = partenaire or Partenaire()
    # Ligne relue et réservée : sans cela, enregistrer un objet périmé recréerait un partenaire supprimé
    verrou = Partenaire.objects.select_for_update().filter(pk=partenaire.pk)
    if partenaire.pk is not None and verrou.first() is None:
        raise PartenaireRefuse("partenaire : n'existe plus")

    if not donnees.nom:
        raise PartenaireRefuse("nom : obligatoire")
    _verifier_texte("nom", donnees.nom, 80)
    if Partenaire.objects.filter(nom=donnees.nom).exclude(pk=partenaire.pk).exists():
        raise PartenaireRefuse("nom : déjà pris par un autre partenaire")
    _verifier_texte("description_fr", donnees.description_fr, 160)
    _verifier_texte("description_en", donnees.description_en, 160)
    if donnees.niveau not in Partenaire.Niveau.values:
        raise PartenaireRefuse("niveau : inconnu")
    _verifier_lien(donnees.lien)
    if not 0 <= donnees.ordre <= ORDRE_MAX:
        raise PartenaireRefuse(f"ordre : de 0 à {ORDRE_MAX}")

    for champ, valeur in vars(donnees).items():
        setattr(partenaire, champ, valeur)
    partenaire.save()
    return partenaire
