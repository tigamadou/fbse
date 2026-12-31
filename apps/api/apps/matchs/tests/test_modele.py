"""Ce que la base refuse de l'app « matchs », contrainte par contrainte."""

from collections.abc import Callable
from datetime import UTC, datetime
from typing import Any

import pytest
from django.db import IntegrityError, transaction
from django.db.models import ProtectedError

from apps.inscriptions.tests.fabriques import creer_epreuve, creer_inscription
from apps.matchs.models import (
    ClassementFinal,
    CopieASupprimer,
    Correction,
    Disqualification,
    Manche,
    Match,
    Phase,
    TirageAuSort,
)
from apps.matchs.tests.fabriques import creer_epreuve_inscrite, creer_match, creer_phase
from apps.tournois.models import TournoiJeu

pytestmark = pytest.mark.django_db


def refuse(contrainte: str, ecrire: Callable[[], object]) -> None:
    with pytest.raises(IntegrityError, match=contrainte), transaction.atomic():
        ecrire()


@pytest.mark.parametrize(
    ("contrainte", "champs"),
    [
        ("matchs_phase_format_connu", {"format": "suisse"}),
        ("matchs_phase_ordre_borne", {"ordre": 0}),
        ("matchs_phase_ordre_borne", {"ordre": 4}),
        ("matchs_phase_etat_connu", {"etat": "perdue"}),
    ],
)
def test_une_phase_hors_regle_est_refusee(contrainte: str, champs: dict[str, Any]) -> None:
    refuse(contrainte, lambda: creer_phase(**champs))


def test_une_phase_nait_a_tirer_et_son_rang_est_unique() -> None:
    phase = creer_phase()

    assert (phase.etat, phase.tiree_le, phase.poules, phase.qualifies) == ("a-tirer", None, 1, 0)
    refuse("matchs_phase_ordre_unique", lambda: creer_phase(phase.epreuve, ordre=phase.ordre))


@pytest.mark.parametrize(
    ("contrainte", "champs"),
    [
        ("matchs_etat_connu", {"etat": "reporte"}),
        ("matchs_vainqueur_connu", {"vainqueur": "c"}),
        ("matchs_forfait_connu", {"forfait": "c"}),
    ],
)
def test_un_match_hors_regle_est_refuse(contrainte: str, champs: dict[str, Any]) -> None:
    refuse(contrainte, lambda: creer_match(**champs))


def test_un_match_nait_a_venir_en_version_un() -> None:
    match = creer_match()

    assert (match.etat, match.version, match.vainqueur, match.forfait) == ("a-venir", 1, "", "")
    assert (match.score_a, match.score_b, match.d_office, match.capture_publique) == (None, None, False, False)


def test_le_numero_est_unique_dans_tout_le_tournoi() -> None:
    premiere = creer_epreuve()
    voisine = TournoiJeu.objects.create(tournoi=premiere.tournoi, jeu=creer_epreuve().jeu, ordre=2)
    creer_match(creer_phase(premiere), numero=1)

    refuse("matchs_numero_unique", lambda: creer_match(creer_phase(voisine), numero=1))
    assert creer_match(creer_phase(creer_epreuve()), numero=1).numero == 1


def test_la_cle_est_unique_dans_la_phase() -> None:
    match = creer_match(cle=1)

    refuse("matchs_cle_unique", lambda: creer_match(match.phase, cle=1))


def test_une_manche_a_un_rang_unique_et_un_vainqueur() -> None:
    match = creer_match()
    Manche.objects.create(match=match, ordre=1, vainqueur="a")

    refuse("matchs_manche_unique", lambda: Manche.objects.create(match=match, ordre=1, vainqueur="b"))
    refuse("matchs_manche_vainqueur", lambda: Manche.objects.create(match=match, ordre=2, vainqueur=""))


def test_une_inscription_n_a_qu_une_place_et_un_tirage() -> None:
    epreuve, [inscription] = creer_epreuve_inscrite(1)
    phase = creer_phase(epreuve)
    ClassementFinal.objects.create(epreuve=epreuve, inscription=inscription, de=1, a=2)
    TirageAuSort.objects.create(phase=phase, groupe=1, inscription=inscription, rang=1)

    refuse(
        "matchs_classement_unique",
        lambda: ClassementFinal.objects.create(epreuve=epreuve, inscription=inscription, de=3, a=3),
    )
    refuse(
        "matchs_tirage_unique",
        lambda: TirageAuSort.objects.create(phase=phase, groupe=1, inscription=inscription, rang=2),
    )
    refuse(
        "matchs_classement_places",
        lambda: ClassementFinal.objects.create(epreuve=epreuve, inscription=creer_inscription(epreuve), de=3, a=2),
    )


def test_l_inscription_d_un_match_est_protegee() -> None:
    epreuve, [inscription] = creer_epreuve_inscrite(1)
    creer_match(creer_phase(epreuve), camp_a=inscription)

    with pytest.raises(ProtectedError):
        inscription.delete()


def test_une_epreuve_sans_inscription_emporte_ses_phases() -> None:
    phase = creer_phase()
    creer_match(phase)

    phase.epreuve.delete()

    assert not Phase.objects.exists()
    assert not Match.objects.exists()


def test_chaque_ligne_se_nomme() -> None:
    epreuve, [inscription] = creer_epreuve_inscrite(1)
    phase = creer_phase(epreuve)
    match = creer_match(phase, numero=28)
    lignes = [
        (phase, f"{epreuve} : phase 1"),
        (match, "M28"),
        (Manche(match=match, ordre=2), "M28, manche 2"),
        (ClassementFinal(inscription=inscription, de=3), f"{inscription} : 3"),
        (TirageAuSort(phase=phase, groupe=1, inscription=inscription), f"{phase}, poule 1 : {inscription}"),
        (Disqualification(inscription=inscription), str(inscription)),
        (Correction(match=match, le=datetime(2027, 3, 6, tzinfo=UTC)), "M28, 2027-03-06"),
        (CopieASupprimer(chemins=["images/a/480.webp", "images/a/partage.jpg"]), "images/a/480.webp"),
    ]

    assert [str(ligne) for ligne, _ in lignes] == [nom for _, nom in lignes]
