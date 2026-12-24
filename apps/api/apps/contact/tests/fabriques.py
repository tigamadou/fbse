"""Données de test du contact. Les écritures passent par les services, comme celles du projet."""

from apps.contact.models import Coordonnees, Question
from apps.contact.services import enregistrer_coordonnees, enregistrer_question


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
