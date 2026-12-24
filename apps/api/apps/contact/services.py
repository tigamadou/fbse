"""Seule porte d'écriture du contact : tout est validé avant d'écrire."""

import re

from django.core.exceptions import ValidationError
from django.db import models, transaction

from apps.contact.models import Coordonnees, Destinataire, Question

# Le seul enregistrement des coordonnées
CLE_COORDONNEES = 1
TELEPHONE = re.compile(r"\+?[0-9 ]*")


class ContactRefuse(ValueError):
    """Contenu refusé ; rien n'est écrit."""


def _controler(objet: models.Model) -> None:
    """Longueurs, présences et formats déclarés par le modèle. L'unicité est tenue par la base."""
    try:
        objet.full_clean(validate_unique=False, validate_constraints=False)
    except ValidationError as refus:
        champ, raisons = next(iter(refus.message_dict.items()))
        raise ContactRefuse(f"{champ} : {raisons[0]}") from refus


def enregistrer_coordonnees(
    *,
    siege_fr: str = "",
    siege_en: str = "",
    horaires_fr: str = "",
    horaires_en: str = "",
    courriel: str = "",
    telephone: str = "",
    whatsapp: str = "",
    latitude: float | None = None,
    longitude: float | None = None,
) -> Coordonnees:
    """Remplace les coordonnées : un champ omis est vidé."""
    valeurs = {
        "siege_fr": siege_fr.strip(),
        "siege_en": siege_en.strip(),
        "horaires_fr": horaires_fr.strip(),
        "horaires_en": horaires_en.strip(),
        "courriel": courriel.strip(),
        "telephone": telephone.strip(),
        "whatsapp": whatsapp.strip(),
        "latitude": latitude,
        "longitude": longitude,
    }
    coordonnees = Coordonnees(pk=CLE_COORDONNEES, **valeurs)
    _controler(coordonnees)
    # Après les longueurs seulement
    for champ in ("telephone", "whatsapp"):
        if not TELEPHONE.fullmatch(getattr(coordonnees, champ)):
            raise ContactRefuse(f"{champ} : des chiffres et des espaces, avec « + » en tête au plus")
    if (latitude is None) != (longitude is None):
        raise ContactRefuse("latitude : la latitude et la longitude vont ensemble")
    if latitude is not None and longitude is not None and not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
        raise ContactRefuse("latitude : position hors du globe")
    enregistrees, _ = Coordonnees.objects.update_or_create(pk=CLE_COORDONNEES, defaults=valeurs)
    return enregistrees


@transaction.atomic
def enregistrer_question(
    *,
    question_fr: str,
    reponse_fr: str,
    question_en: str = "",
    reponse_en: str = "",
    ordre: int = 0,
    publiee: bool = True,
    question: Question | None = None,
) -> Question:
    """Crée une question, ou réécrit celle donnée."""
    cible = Question()
    if question is not None:
        # Relue sous verrou : l'objet reçu peut être périmé
        relue = Question.objects.select_for_update().filter(pk=question.pk).first()
        if relue is None:
            raise ContactRefuse("question : supprimée entre-temps")
        cible = relue
    cible.question_fr, cible.question_en = question_fr.strip(), question_en.strip()
    cible.reponse_fr, cible.reponse_en = reponse_fr.strip(), reponse_en.strip()
    cible.ordre, cible.publiee = ordre, publiee
    _controler(cible)
    cible.save()
    return cible


def regler_destinataire(objet: str, courriel: str) -> Destinataire:
    """Adresse d'un objet, ou adresse par défaut si l'objet est vide."""
    destinataire = Destinataire(objet=objet, courriel=courriel.strip())
    _controler(destinataire)
    regle, _ = Destinataire.objects.update_or_create(objet=objet, defaults={"courriel": destinataire.courriel})
    return regle
