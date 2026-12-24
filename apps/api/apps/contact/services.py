"""Seule porte d'écriture du contact : tout est validé avant d'écrire."""

import re
import secrets
from dataclasses import asdict
from datetime import datetime

from django.core.exceptions import ValidationError
from django.db import IntegrityError, models, transaction
from django.utils import timezone

from apps.contact import courriels
from apps.contact.models import Coordonnees, Destinataire, Message, Question
from apps.contact.validation import Saisie

# Le seul enregistrement des coordonnées
CLE_COORDONNEES = 1
TELEPHONE = re.compile(r"\+?[0-9 ]*")
# Sans 0, O, 1, I ni L : une référence se dicte sans ambiguïté
ALPHABET_REFERENCE = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"
ESSAIS_DE_REFERENCE = 5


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


def generer_reference(le: datetime) -> str:
    """FBSE-AAMM-XXXXXX : non devinable, un numéro qui se suit révélerait le nombre de demandes."""
    tirage = "".join(secrets.choice(ALPHABET_REFERENCE) for _ in range(6))
    return f"FBSE-{timezone.localtime(le):%y%m}-{tirage}"


def _creer_message(valeurs: dict[str, str], recu_le: datetime) -> Message:
    """Retire une autre référence tant que celle tirée est prise, chaque essai dans son point de sauvegarde."""
    essais = 1
    while True:
        try:
            with transaction.atomic():
                return Message.objects.create(
                    reference=generer_reference(recu_le), accord_le=recu_le, recu_le=recu_le, **valeurs
                )
        except IntegrityError:
            if essais == ESSAIS_DE_REFERENCE:
                raise
            essais += 1


@transaction.atomic
def enregistrer_message(saisie: Saisie, *, recu_le: datetime | None = None) -> Message:
    """Enregistre une saisie contrôlée et met en file ses e-mails ; l'accord est daté de sa réception."""
    message = _creer_message(asdict(saisie), recu_le or timezone.now())
    message.envois.add(*courriels.envoyer(message))
    return message
