"""Données de test du contact. Les écritures passent par les services, comme celles du projet."""

from datetime import datetime

from apps.contact.models import Coordonnees, Message, Question
from apps.contact.services import enregistrer_coordonnees, enregistrer_message, enregistrer_question
from apps.contact.validation import valider


def coordonnees(**champs: object) -> Coordonnees:
    valeurs: dict[str, object] = {
        "siege_fr": "Siège de test",
        "siege_en": "Test headquarters",
        "horaires_fr": "Lun.–ven.",
        "horaires_en": "Mon–Fri",
        "courriel": "bureau@fbse.test",
        "telephone": "+229 01 00 00 00 00",
    }
    return enregistrer_coordonnees(**(valeurs | champs))  # type: ignore[arg-type]


def question(**champs: object) -> Question:
    valeurs: dict[str, object] = {"question_fr": "Combien ?", "reponse_fr": "Rien."}
    return enregistrer_question(**(valeurs | champs))  # type: ignore[arg-type]


def saisie(**champs: object) -> dict[str, object]:
    """Corps valide du formulaire."""
    valeurs: dict[str, object] = {
        "objet": "general",
        "nom": "Personne de test",
        "courriel": "personne@fbse.test",
        "message": "Bonjour, ceci est un message de test.",
        "accord": True,
        "langue": "fr",
    }
    return valeurs | champs


def message(*, objet: str = "general", recu_le: datetime | None = None, **champs: object) -> Message:
    """Message enregistré par le service, e-mails mis en file compris."""
    presse = {"media": "Journal de test"} if objet == "presse" else {}
    return enregistrer_message(valider(saisie(objet=objet, **(presse | champs))), recu_le=recu_le)
