"""Le schéma des routes des tournois : le contrat du § 17."""

from typing import Any

import pytest
from drf_spectacular.generators import SchemaGenerator

COMMUN = ["slug", "nom", "langue", "debut", "fin", "statut", "jeux", "format", "en_ligne", "lieu"]
LIGNE = [*COMMUN, "label", "categorie", "departement", "inscrits", "places", "ouverture"]


@pytest.fixture(scope="module")
def schema() -> Any:
    generateur = SchemaGenerator()  # type: ignore[no-untyped-call]
    return generateur.get_schema(request=None, public=True)  # type: ignore[no-untyped-call]


@pytest.fixture(scope="module")
def composants(schema: Any) -> Any:
    return schema["components"]["schemas"]


@pytest.mark.parametrize(
    ("composant", "cles"),
    [
        ("AnnuaireTournois", ["base", "total", "page", "par_page", "tournois", "filtres"]),
        ("LigneTournoi", LIGNE),
        ("FormatEpreuve", ["participants", "titulaires"]),
        ("FiltresTournois", ["jeux", "departements", "lieu", "communaute"]),
        ("TournoiLieuFiltre", ["slug", "nom"]),
        ("TournoiCommunauteFiltre", ["slug", "nom"]),
        ("Calendrier", ["mois", "precedent", "suivant", "aujourdhui", "jours", "tournois", "filtres"]),
        ("JourCalendrier", ["jour", "tournois"]),
        ("TournoiCalendrier", COMMUN),
        ("FiltresCalendrier", ["jeux", "departements"]),
    ],
)
def test_champs_obligatoires(composants: Any, composant: str, cles: list[str]) -> None:
    assert sorted(composants[composant]["required"]) == sorted(cles)


@pytest.mark.parametrize(
    ("composant", "annulables"),
    [
        ("LigneTournoi", {"format", "departement", "places", "ouverture"}),
        ("FiltresTournois", {"lieu", "communaute"}),
        ("Calendrier", {"precedent", "suivant"}),
        ("TournoiCalendrier", {"format"}),
    ],
)
def test_champs_annulables(composants: Any, composant: str, annulables: set[str]) -> None:
    proprietes = composants[composant]["properties"]

    assert {champ for champ, forme in proprietes.items() if forme.get("nullable")} == annulables


@pytest.mark.parametrize(
    ("composant", "champ", "valeurs"),
    [
        ("LigneTournoi", "statut", ["a-venir", "en-cours", "termine", "annule"]),
        ("LigneTournoi", "label", ["officiel", "homologue", "communautaire"]),
        ("LigneTournoi", "categorie", ["open", "feminin", "jeunes", "veterans"]),
        ("FormatEpreuve", "participants", ["joueurs", "teams"]),
        ("TournoiCalendrier", "statut", ["a-venir", "en-cours", "termine", "annule"]),
    ],
)
def test_enumerations_en_ligne(composants: Any, composant: str, champ: str, valeurs: list[str]) -> None:
    assert composants[composant]["properties"][champ]["oneOf"] == [{"type": "string", "enum": valeurs}]


def test_calendrier_indexe_les_tournois_par_adresse(composants: Any) -> None:
    tournois = composants["Calendrier"]["properties"]["tournois"]

    assert tournois["additionalProperties"] == {"$ref": "#/components/schemas/TournoiCalendrier"}


FICHE = [
    "slug", "nom", "langue", "debut", "fin", "statut", "label", "categorie", "en_ligne", "lieu", "departement",
    "inscrits", "ouverture", "heure", "jeux", "image", "organisateur", "lieu_accueil", "presentation", "deroule",
    "reglement", "accueil", "materiel", "spectateurs", "age_minimum", "participation", "cloture", "annulation", "lien",
]  # fmt: skip


@pytest.mark.parametrize(
    ("composant", "cles", "annulables"),
    [
        (
            "FicheTournoi",
            FICHE,
            {"departement", "ouverture", "heure", "image", "organisateur", "lieu_accueil", "cloture"},
        ),
        ("EpreuveTournoi", ["slug", "nom", "code", "participants", "titulaires", "places", "inscrits"],
         {"titulaires", "places"}),
        ("Organisateur", ["slug", "nom"], set()),
        ("LieuDAccueil", ["slug", "nom", "ville", "adresse", "latitude", "longitude"], {"latitude", "longitude"}),
        ("EtapeTournoi", ["titre", "phrase", "horaire"], set()),
        ("ReglementTournoi", ["points", "document"], {"document"}),
        ("DocumentReglement", ["format", "taille", "langue_fichier", "adresse"], set()),
    ],
)  # fmt: skip
def test_fiche(composants: Any, composant: str, cles: list[str], annulables: set[str]) -> None:
    forme = composants[composant]

    assert sorted(forme["required"]) == sorted(cles)
    assert {champ for champ, propriete in forme["properties"].items() if propriete.get("nullable")} == annulables


@pytest.mark.parametrize(
    ("composant", "cles", "annulables"),
    [
        ("ParticipantsTournoi",
         ["base", "total", "page", "par_page", "jeu", "format", "non_affiches", "joueurs", "teams"], set()),
        ("JoueurParticipant", ["slug", "pseudo", "nom", "image", "departement", "teams"],
         {"nom", "image", "departement"}),
        ("TeamParticipante", ["slug", "nom", "tag", "logo"], {"logo"}),
        ("FormatEpreuve", ["participants", "titulaires"], {"titulaires"}),
    ],
)  # fmt: skip
def test_participants(composants: Any, composant: str, cles: list[str], annulables: set[str]) -> None:
    forme = composants[composant]

    assert sorted(forme["required"]) == sorted(cles)
    assert {champ for champ, propriete in forme["properties"].items() if propriete.get("nullable")} == annulables


def test_aucun_aligne_au_schema(composants: Any) -> None:
    assert "AligneCite" not in composants
    assert "alignes" not in composants["TeamParticipante"]["properties"]


def test_agenda_en_texte_calendrier(schema: Any) -> None:
    reponses = schema["paths"]["/api/v1/tournois/{slug}/agenda.ics"]["get"]["responses"]

    assert reponses["200"]["content"] == {"text/calendar": {"schema": {"type": "string"}}}
    assert list(reponses["404"]["content"]) == ["application/json"]
