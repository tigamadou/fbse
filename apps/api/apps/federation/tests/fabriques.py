from datetime import date
from itertools import count
from typing import Any

from apps.federation.models import Commission, DateCle, Ligue, Mandat, Membre

_numeros = count(1)


def creer_date_cle(**champs: object) -> DateCle:
    numero = next(_numeros)
    valeurs: dict[str, Any] = {"mois": date(2024, 1, 1), "titre_fr": f"Date {numero}", "texte_fr": f"Texte {numero}"}
    return DateCle.objects.create(**(valeurs | champs))


def creer_membre(**champs: object) -> Membre:
    numero = next(_numeros)
    valeurs: dict[str, Any] = {
        "nom": "Prénom Nom",
        "fonction_fr": f"Fonction {numero}",
        "presentation_fr": f"Présentation {numero}",
    }
    return Membre.objects.create(**(valeurs | champs))


def creer_commission(**champs: object) -> Commission:
    numero = next(_numeros)
    valeurs: dict[str, Any] = {
        "nom_fr": f"Commission {numero}",
        "role_fr": f"Rôle {numero}",
        "description_fr": f"Description {numero}",
        "presidence": "Prénom Nom",
        "membres": 3,
    }
    return Commission.objects.create(**(valeurs | champs))


def creer_ligue(**champs: object) -> Ligue:
    """Un département n'a qu'une ligue : sans « departement », prend le premier encore libre."""
    valeurs: dict[str, Any] = {"etat": "active"} | champs
    if "departement" not in valeurs:
        prises = set(Ligue.objects.values_list("departement", flat=True))
        valeurs["departement"] = next(code for code in Ligue.Departement.values if code not in prises)
    return Ligue.objects.create(**valeurs)


def creer_mandat(**champs: object) -> Mandat:
    valeurs: dict[str, Any] = {"pk": 1, "debut": 2025, "fin": 2029}
    return Mandat.objects.create(**(valeurs | champs))
