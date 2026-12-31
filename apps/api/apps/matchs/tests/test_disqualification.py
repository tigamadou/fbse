"""Disqualifier : forfaits d'office en élimination, matchs de poule annulés ou gardés."""

from collections.abc import Callable
from typing import Any

import pytest

from apps.inscriptions.models import Inscription
from apps.matchs import lecture
from apps.matchs.models import ClassementFinal, Disqualification, Match
from apps.matchs.services import (
    DonneesPhase,
    DonneesScore,
    SaisieRefusee,
    annuler_tirage,
    disqualifier,
    mettre_en_direct,
    saisir,
    tirer,
)
from apps.matchs.tests.aides import (
    DOUBLE,
    SIMPLE,
    camps,
    epreuve_tiree,
    forfait,
    gagner,
    gagner_entre,
    match,
    matchs,
    par_les_tetes,
    passer,
    phase,
    releve,
)
from apps.tournois.models import Tournoi, TournoiJeu

pytestmark = pytest.mark.django_db

CHAMPIONNAT = DonneesPhase(format="championnat", manches=1)


def poules(qualifies: int) -> DonneesPhase:
    return DonneesPhase(format="poules", manches=1, poules=2, qualifies=qualifies)


def refuse(motif: str, agir: Callable[[], Any]) -> None:
    avant = releve()
    with pytest.raises(SaisieRefusee, match=motif):
        agir()
    assert releve() == avant


def etat(joue: Match) -> tuple[str, str, str, bool]:
    return joue.etat, joue.forfait, joue.vainqueur, joue.d_office


def places(epreuve: TournoiJeu) -> dict[int, tuple[int, int]]:
    lignes = ClassementFinal.objects.filter(epreuve=epreuve)
    return {inscription: (de, a) for inscription, de, a in lignes.values_list("inscription_id", "de", "a")}


def test_un_disqualifie_perd_ses_matchs_des_qu_il_y_arrive() -> None:
    epreuve, [un, _, trois, quatre] = epreuve_tiree(4, DOUBLE)
    version = match(epreuve, 1).version

    disqualifier(un)

    assert etat(match(epreuve, 1)) == ("termine", "a", "b", True)
    assert match(epreuve, 1).version == version + 1
    assert camps(match(epreuve, 3)) == (quatre.pk, None)
    gagner(epreuve, 2)
    # Il descend chez les perdants, où il perd aussi
    assert camps(match(epreuve, 4)) == (un.pk, trois.pk)
    assert etat(match(epreuve, 4)) == ("termine", "a", "b", True)
    assert camps(match(epreuve, 5)) == (trois.pk, None)


def test_deux_disqualifies_face_a_face_font_un_double_forfait() -> None:
    epreuve, [un, _, _, quatre] = epreuve_tiree(4)
    # Posée sans le service, qui rendrait aussitôt le premier forfait
    Disqualification.objects.create(inscription=un)

    disqualifier(quatre)

    assert etat(match(epreuve, 1)) == ("termine", "double", "", True)
    assert match(epreuve, 3).etat == "exempte"


def test_on_ne_saisit_pas_un_resultat_d_office_et_le_direct_s_arrete() -> None:
    epreuve, [un, *_] = epreuve_tiree(4)
    mettre_en_direct(match(epreuve, 1))

    disqualifier(un)

    assert not Tournoi.objects.get().en_direct
    office = match(epreuve, 1)
    refuse("match : résultat d'office", lambda: saisir(office, DonneesScore(a=2, b=0), version=office.version))


def test_une_poule_annule_tout_si_moins_de_la_moitie_est_jouee() -> None:
    epreuve, [un, deux, trois, quatre] = epreuve_tiree(4, CHAMPIONNAT)
    gagner_entre(epreuve, un, deux)

    disqualifier(un)

    siens = [m for m in matchs(epreuve) if un.pk in camps(m)]
    assert [m.etat for m in siens] == ["annule"] * 3
    # Le score joué est gardé, et ignoré
    [joue] = [m for m in siens if m.score_a is not None]
    assert deux.pk in camps(joue)
    table = lecture.tables(phase(epreuve))[1]
    assert [(ligne.participant, ligne.joues) for ligne in table if ligne.participant != un.pk] == [
        (deux.pk, 0),
        (trois.pk, 0),
        (quatre.pk, 0),
    ]
    assert (table[-1].participant, table[-1].disqualifie) == (un.pk, True)
    assert joue.pk not in {m.pk for m in lecture.joues()}
    refuse("match : annulé", lambda: saisir(joue, DonneesScore(a=1, b=0), version=joue.version))


def test_une_poule_garde_les_matchs_joues_a_la_moitie() -> None:
    epreuve, [un, deux, trois, quatre] = epreuve_tiree(4, CHAMPIONNAT)
    gagner_entre(epreuve, un, deux)
    gagner_entre(epreuve, un, trois)

    disqualifier(un)

    siens = {next(c for c in camps(m) if c != un.pk): m for m in matchs(epreuve) if un.pk in camps(m)}
    assert [(siens[i.pk].etat, siens[i.pk].d_office) for i in (deux, trois, quatre)] == [
        ("termine", False),
        ("termine", False),
        ("termine", True),
    ]
    assert siens[quatre.pk].forfait in ("a", "b")
    for un_, autre in ((deux, trois), (deux, quatre), (trois, quatre)):
        gagner_entre(epreuve, un_, autre)
    assert places(epreuve) == {deux.pk: (1, 1), trois.pk: (2, 2), quatre.pk: (3, 3), un.pk: (4, 4)}


def test_un_disqualifie_de_poule_n_est_jamais_qualifie() -> None:
    epreuve, inscriptions = epreuve_tiree(6, poules(1), SIMPLE)
    premier = inscriptions[0]

    disqualifier(premier)
    par_les_tetes(epreuve, inscriptions)

    finale = match(epreuve, 1, 2)
    assert set(camps(finale)) == {inscriptions[3].pk, inscriptions[1].pk}


def test_moins_de_deux_qualifies_la_phase_suivante_n_a_aucun_match() -> None:
    epreuve, inscriptions = epreuve_tiree(6, poules(1), SIMPLE)
    for inscription in (inscriptions[0], inscriptions[3], inscriptions[4]):
        disqualifier(inscription)

    par_les_tetes(epreuve, inscriptions)

    assert not matchs(epreuve, 2)
    assert (phase(epreuve, 2).etat, phase(epreuve, 2).tiree_le is not None) == ("finie", True)
    assert places(epreuve)[inscriptions[1].pk] == (1, 1)
    assert len(places(epreuve)) == 6


def test_une_phase_deja_finie_n_est_pas_retouchee() -> None:
    epreuve, inscriptions = epreuve_tiree(6, poules(1), SIMPLE)
    par_les_tetes(epreuve, inscriptions)
    avant = [(m.etat, m.forfait, m.version) for m in matchs(epreuve)]
    finale = match(epreuve, 1, 2)

    disqualifier(inscriptions[0])

    assert [(m.etat, m.forfait, m.version) for m in matchs(epreuve)] == avant
    assert match(epreuve, 1, 2).vainqueur != ""
    assert camps(match(epreuve, 1, 2)) == camps(finale)
    assert Disqualification.objects.get().epargnees == [phase(epreuve).pk]
    assert places(epreuve)[inscriptions[1].pk] == (1, 1)


@pytest.mark.parametrize("cote", ["a", "b"])
def test_une_correction_en_amont_l_amene_ou_l_ecarte_sans_accord(cote: str) -> None:
    epreuve, [un, _, _, quatre] = epreuve_tiree(4)
    gagner(epreuve, 1, cote)
    disqualifie = un if cote == "b" else quatre
    disqualifier(disqualifie)
    assert match(epreuve, 3).etat == "a-venir"

    gagner(epreuve, 1, "b" if cote == "a" else "a")
    assert disqualifie.pk in camps(match(epreuve, 3))
    gagner(epreuve, 2)
    assert etat(match(epreuve, 3)) == ("termine", "a", "b", True)

    gagner(epreuve, 1, cote)

    finale = match(epreuve, 3)
    assert disqualifie.pk not in camps(finale)
    assert etat(finale) == ("a-venir", "", "", False)


def test_une_disqualification_s_efface_avec_le_tirage_et_vaut_au_retirage() -> None:
    epreuve, [un, *_] = epreuve_tiree(4)
    disqualifier(un)

    tirer(epreuve, graine=2)

    assert etat(match(epreuve, 1))[0] == "termine"
    assert match(epreuve, 1).d_office
    annuler_tirage(epreuve)
    assert not Disqualification.objects.exists()


def test_une_disqualification_apres_un_forfait_saisi_le_laisse() -> None:
    epreuve, [un, *_] = epreuve_tiree(4)
    forfait(match(epreuve, 1), "b")

    disqualifier(un)

    assert etat(match(epreuve, 1)) == ("termine", "b", "a", False)
    gagner(epreuve, 2)
    assert etat(match(epreuve, 3)) == ("termine", "a", "b", True)


def finir(epreuve: TournoiJeu) -> None:
    par_les_tetes(epreuve, list(epreuve.inscriptions.order_by("tete_de_serie")))
    passer(epreuve.tournoi, "termine")


@pytest.mark.parametrize(
    ("preparer", "motif"),
    [
        (lambda e, i: disqualifier(i), "disqualification : déjà faite"),
        (lambda e, i: Inscription.objects.filter(pk=i.pk).update(etat="retiree"), "inscription : retirée"),
        (lambda e, i: finir(e), "disqualification : le statut du tournoi"),
        (lambda e, i: TournoiJeu.objects.filter(pk=e.pk).update(tirage_le=None), "epreuve : pas encore tirée"),
    ],
    ids=["deux-fois", "retiree", "terminee", "non-tiree"],
)
def test_les_refus(preparer: Callable[[TournoiJeu, Inscription], object], motif: str) -> None:
    epreuve, [un, *_] = epreuve_tiree(4)
    preparer(epreuve, un)

    refuse(motif, lambda: disqualifier(un))


def test_une_inscription_disparue_est_refusee() -> None:
    epreuve, _ = epreuve_tiree(2)
    fantome = Inscription(pk=999999, epreuve=epreuve)

    with pytest.raises(SaisieRefusee, match="inscription : n'existe plus"):
        disqualifier(fantome)


def test_une_elimination_finie_puis_rouverte_applique_le_forfait_d_office() -> None:
    epreuve, inscriptions = epreuve_tiree(4)
    par_les_tetes(epreuve, inscriptions)
    finaliste = inscriptions[1]

    disqualifier(finaliste)
    gagner(epreuve, 1, "b", effacer_suites=True)

    finale = match(epreuve, 3)
    assert finaliste.pk in camps(finale)
    assert (finale.etat, finale.d_office) == ("termine", True)
    assert Disqualification.objects.get().epargnees == []


def test_un_retirage_ne_garde_aucune_phase_epargnee() -> None:
    epreuve, [un, deux] = epreuve_tiree(2, CHAMPIONNAT)
    disqualifier(un)
    # La phase est finie par le forfait du premier : le second l'épargne
    disqualifier(deux)
    assert lecture.exclus(phase(epreuve)) == {un.pk}

    tirer(epreuve, graine=2)

    assert lecture.exclus(phase(epreuve)) == {un.pk, deux.pk}
