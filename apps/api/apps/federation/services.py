"""Seule porte d'écriture de l'institution : tout est validé avant d'écrire."""

import copy
from dataclasses import dataclass, fields
from datetime import date
from typing import TYPE_CHECKING, Any

from django.core.exceptions import NON_FIELD_ERRORS, ValidationError
from django.db import models, transaction

from apps.federation.models import Commission, DateCle, Ligue, Mandat, Membre
from apps.images.models import Image

if TYPE_CHECKING:
    from _typeshed import DataclassInstance

# Le seul mandat
CLE_MANDAT = 1


class FederationRefusee(ValueError):
    """Message « champ : raison »."""


@dataclass(frozen=True, kw_only=True)
class DonneesDateCle:
    mois: date
    titre_fr: str
    texte_fr: str
    titre_en: str = ""
    texte_en: str = ""


@dataclass(frozen=True, kw_only=True)
class DonneesMembre:
    nom: str
    fonction_fr: str
    presentation_fr: str
    fonction_en: str = ""
    presentation_en: str = ""
    image: Image | None = None
    ordre: int = 0


@dataclass(frozen=True, kw_only=True)
class DonneesCommission:
    nom_fr: str
    role_fr: str
    description_fr: str
    presidence: str
    membres: int
    nom_en: str = ""
    role_en: str = ""
    description_en: str = ""
    ordre: int = 0


@dataclass(frozen=True, kw_only=True)
class DonneesLigue:
    departement: str
    etat: str
    responsable: str = ""
    role: str = ""


def _champs(donnees: DataclassInstance) -> dict[str, Any]:
    return {champ.name: getattr(donnees, champ.name) for champ in fields(donnees)}


@transaction.atomic
def _enregistrer[M: models.Model](objet: M, valeurs: dict[str, Any]) -> M:
    """Écrit sur une copie : un refus ne change rien, ni en base ni sur l'objet passé."""
    # Ligne relue et réservée : sans cela, enregistrer un objet périmé recréerait une ligne supprimée.
    # `_state.adding` et non `pk` : `delete()` vide la clé de l'objet supprimé
    verrou = type(objet)._default_manager.select_for_update().filter(pk=objet.pk)
    if not objet._state.adding and verrou.first() is None:
        raise FederationRefusee(f"{objet._meta.model_name} : n'existe plus")
    copie = copy.copy(objet)
    for nom, valeur in valeurs.items():
        setattr(copie, nom, valeur.strip() if isinstance(valeur, str) else valeur)
    try:
        copie.full_clean()
    except ValidationError as refus:
        champ, raisons = next(iter(refus.message_dict.items()))
        if champ == NON_FIELD_ERRORS:
            champ = str(copie._meta.model_name)
        raise FederationRefusee(f"{champ} : {raisons[0]}") from refus
    copie.save()
    return copie


def enregistrer_date_cle(donnees: DonneesDateCle, date_cle: DateCle | None = None) -> DateCle:
    return _enregistrer(date_cle or DateCle(), _champs(donnees) | {"mois": donnees.mois.replace(day=1)})


def enregistrer_membre(donnees: DonneesMembre, membre: Membre | None = None) -> Membre:
    return _enregistrer(membre or Membre(), _champs(donnees))


def enregistrer_commission(donnees: DonneesCommission, commission: Commission | None = None) -> Commission:
    return _enregistrer(commission or Commission(), _champs(donnees))


def enregistrer_ligue(donnees: DonneesLigue) -> Ligue:
    """Crée ou remplace la ligue du département."""
    ligue = Ligue.objects.filter(departement=donnees.departement.strip()).first()
    return _enregistrer(ligue or Ligue(), _champs(donnees))


def enregistrer_mandat(debut: int, fin: int) -> Mandat:
    """Crée ou remplace le seul mandat."""
    mandat = Mandat.objects.filter(pk=CLE_MANDAT).first()
    return _enregistrer(mandat or Mandat(pk=CLE_MANDAT), {"debut": debut, "fin": fin})
