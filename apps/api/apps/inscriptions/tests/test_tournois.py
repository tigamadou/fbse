"""Les refus de la base sur une épreuve inscrite, rendus par les services des tournois."""

from datetime import date
from typing import Any

import pytest

from apps.inscriptions.tests.fabriques import creer_epreuve, creer_inscription
from apps.jeux.tests.fabriques import creer_jeu
from apps.tournois.models import Tournoi, TournoiJeu
from apps.tournois.services import (
    DonneesEpreuve,
    DonneesTournoi,
    TournoiRefuse,
    enregistrer_tournoi,
    supprimer_brouillon,
)

pytestmark = pytest.mark.django_db


def reecrire(epreuve: TournoiJeu, **champs: Any) -> Tournoi:
    """Réenregistre le tournoi, sa seule épreuve changée des champs donnés."""
    actuels: dict[str, Any] = {
        nom: getattr(epreuve, nom) for nom in ("participants", "titulaires", "remplacants", "places")
    }
    return enregistrer_tournoi(
        DonneesTournoi(
            nom_fr="Coupe",
            debut=date(2027, 3, 6),
            fin=date(2027, 3, 6),
            lieu_fr="Salle",
            departement="zou",
            epreuves=[DonneesEpreuve(jeu=epreuve.jeu, **(actuels | champs))],
        ),
        epreuve.tournoi,
    )


def releve() -> tuple[list[Any], list[Any]]:
    return list(Tournoi.objects.order_by("pk").values()), list(TournoiJeu.objects.order_by("pk").values())


def inscrite(**epreuve: Any) -> TournoiJeu:
    lue = creer_epreuve(**epreuve)
    for _ in range(3):
        creer_inscription(lue)
    return lue


def test_moins_de_places_que_d_inscrits_est_refuse() -> None:
    epreuve = inscrite(places=4)
    avant = releve()

    with pytest.raises(TournoiRefuse, match=r"^places : moins de places que d'inscrits$"):
        reecrire(epreuve, places=2)

    assert releve() == avant
    reecrire(epreuve, places=3)


@pytest.mark.parametrize(
    "champs",
    [{"participants": "joueurs", "titulaires": None, "remplacants": 0}, {"titulaires": 3}, {"remplacants": 0}],
    ids=["participants", "titulaires", "remplacants"],
)
def test_le_format_d_une_epreuve_inscrite_est_garde(champs: dict[str, Any]) -> None:
    epreuve = inscrite(participants="teams", titulaires=2, remplacants=1)
    avant = releve()

    with pytest.raises(TournoiRefuse, match=r"^epreuves : des participants sont déjà inscrits$"):
        reecrire(epreuve, **champs)

    assert releve() == avant


def test_une_epreuve_inscrite_se_reenregistre() -> None:
    epreuve = inscrite(participants="teams", titulaires=2, remplacants=1)

    reecrire(epreuve, remplacants=3, places=8)

    assert TournoiJeu.objects.values_list("pk", "remplacants", "places").get() == (epreuve.pk, 3, 8)


def test_un_jeu_inscrit_ne_se_retire_pas() -> None:
    epreuve = inscrite()
    avant = releve()

    with pytest.raises(TournoiRefuse, match=r"^epreuves : un jeu retiré a des inscriptions$"):
        enregistrer_tournoi(
            DonneesTournoi(
                nom_fr="Coupe",
                debut=date(2027, 3, 6),
                fin=date(2027, 3, 6),
                lieu_fr="Salle",
                departement="zou",
                epreuves=[DonneesEpreuve(jeu=creer_jeu())],
            ),
            epreuve.tournoi,
        )

    assert releve() == avant


def test_un_brouillon_inscrit_ne_se_supprime_pas() -> None:
    epreuve = inscrite(statut=Tournoi.Statut.BROUILLON)
    avant = releve()

    with pytest.raises(TournoiRefuse, match=r"^epreuves : ce tournoi a des inscriptions$"):
        supprimer_brouillon(epreuve.tournoi)

    assert releve() == avant
