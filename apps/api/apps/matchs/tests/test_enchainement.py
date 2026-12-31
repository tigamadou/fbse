"""D'une phase à la suivante, jusqu'au classement final ; égalités départagées au sort."""

from collections.abc import Callable

import pytest

from apps.inscriptions.models import Inscription
from apps.matchs import lecture
from apps.matchs.models import ClassementFinal, Match, TirageAuSort
from apps.matchs.services import DonneesPhase, SaisieRefusee, departager, disqualifier
from apps.matchs.tests.aides import (
    DOUBLE,
    SIMPLE,
    camps,
    cycle,
    epreuve_tiree,
    forfait,
    gagner,
    match,
    matchs,
    par_les_tetes,
    passer,
    phase,
    releve,
)
from apps.tournois.models import TournoiJeu

pytestmark = pytest.mark.django_db

CHAMPIONNAT = DonneesPhase(format="championnat", manches=1)


def poules(nombre: int, qualifies: int, manches: int = 1) -> DonneesPhase:
    return DonneesPhase(format="poules", manches=manches, poules=nombre, qualifies=qualifies)


def places(epreuve: TournoiJeu) -> list[tuple[int, int, int]]:
    lignes = ClassementFinal.objects.filter(epreuve=epreuve).order_by("de", "inscription_id")
    return list(lignes.values_list("inscription_id", "de", "a"))


def refuse(motif: str, agir: Callable[[], object]) -> None:
    avant = releve()
    with pytest.raises(SaisieRefusee, match=motif):
        agir()
    assert releve() == avant


@pytest.mark.parametrize(
    ("n", "phases"),
    [
        (6, (SIMPLE,)),
        (4, (CHAMPIONNAT,)),
        (6, (poules(2, 2), SIMPLE)),
        (4, (DonneesPhase(format="championnat", manches=1, qualifies=3), DOUBLE)),
        (12, (poules(4, 2), poules(2, 2), SIMPLE)),
    ],
    ids=["elimination", "championnat", "poules", "championnat-qualificatif", "deux-poules"],
)
def test_chaque_enchainement_donne_une_place_a_chacun(n: int, phases: tuple[DonneesPhase, ...]) -> None:
    epreuve, inscriptions = epreuve_tiree(n, *phases)

    for ordre in range(1, len(phases) + 1):
        par_les_tetes(epreuve, inscriptions, ordre)

    assert [p.etat for p in lecture.phases(epreuve)] == ["finie"] * len(phases)
    lignes = places(epreuve)
    assert sorted(inscription for inscription, _, _ in lignes) == sorted(i.pk for i in inscriptions)
    assert lignes[0] == (inscriptions[0].pk, 1, 1)
    assert max(a for _, _, a in lignes) == n


def test_la_phase_suivante_parait_au_dernier_score() -> None:
    epreuve, _ = epreuve_tiree(6, poules(2, 2), SIMPLE)
    poule = {camp: m.groupe for m in matchs(epreuve) for camp in (m.camp_a_id, m.camp_b_id)}
    for joue in matchs(epreuve)[:-1]:
        gagner(epreuve, joue.cle)
    assert not matchs(epreuve, 2)
    assert (phase(epreuve, 2).etat, phase(epreuve, 2).tiree_le) == ("a-tirer", None)

    gagner(epreuve, matchs(epreuve)[-1].cle)

    finale = matchs(epreuve, 2)
    assert [m.numero for m in finale] == [7, 8, 9]
    assert phase(epreuve, 2).etat == "en-cours"
    assert phase(epreuve, 2).tiree_le is not None
    assert all(poule[m.camp_a_id] != poule[m.camp_b_id] for m in finale if m.tour == 1)


def test_une_egalite_bloque_la_phase_jusqu_au_tirage_au_sort() -> None:
    epreuve, [un, deux, trois] = epreuve_tiree(3, CHAMPIONNAT)

    cycle(epreuve, un, deux, trois)

    assert phase(epreuve).etat == "a-departager"
    assert not places(epreuve)
    assert [ligne.a_departager for ligne in lecture.tables(phase(epreuve))[1]] == [True, True, True]

    departager(phase(epreuve), 1, [trois, un, deux])

    assert phase(epreuve).etat == "finie"
    assert places(epreuve) == [(trois.pk, 1, 1), (un.pk, 2, 2), (deux.pk, 3, 3)]
    assert list(TirageAuSort.objects.order_by("rang").values_list("inscription", "rang", "groupe")) == [
        (trois.pk, 1, 1),
        (un.pk, 2, 1),
        (deux.pk, 3, 1),
    ]
    # Un tirage se refait tant que rien ne le suit
    departager(phase(epreuve), 1, [deux, trois, un])
    assert [inscription for inscription, _, _ in places(epreuve)] == [deux.pk, trois.pk, un.pk]


def test_un_departage_de_poule_tire_la_phase_suivante() -> None:
    epreuve, inscriptions = epreuve_tiree(6, poules(2, 1), SIMPLE)
    premiere = [i for i in inscriptions if i.pk in {inscriptions[k].pk for k in (0, 3, 4)}]
    cycle(epreuve, *premiere)
    for joue in matchs(epreuve):
        if joue.groupe == 2:
            gagner(epreuve, joue.cle)
    assert not matchs(epreuve, 2)

    departager(phase(epreuve), 1, premiere[::-1])

    finale = match(epreuve, 1, 2)
    assert premiere[-1].pk in (finale.camp_a_id, finale.camp_b_id)


@pytest.mark.parametrize(
    ("ordre", "groupe", "motif"),
    [
        ([0, 1], 1, "ordre : exactement les ex æquo de la poule"),
        ([0, 1, 1], 1, "ordre : exactement les ex æquo de la poule"),
        ([0, 1, 2, 2], 1, "ordre : exactement les ex æquo de la poule"),
        ([0, 1, 2], 2, "departage : aucune égalité"),
    ],
)
def test_un_departage_hors_regle_est_refuse(ordre: list[int], groupe: int, motif: str) -> None:
    epreuve, inscriptions = epreuve_tiree(3, CHAMPIONNAT)
    cycle(epreuve, *inscriptions)

    refuse(motif, lambda: departager(phase(epreuve), groupe, [inscriptions[k] for k in ordre]))


def test_on_ne_departage_ni_une_poule_en_cours_ni_un_tournoi_fini() -> None:
    epreuve, inscriptions = epreuve_tiree(3, CHAMPIONNAT)

    refuse("departage : la poule n'est pas finie", lambda: departager(phase(epreuve), 1, inscriptions))

    cycle(epreuve, *inscriptions)
    passer(epreuve.tournoi, "annule")
    refuse("departage : le statut du tournoi", lambda: departager(phase(epreuve), 1, inscriptions))


def test_un_departage_d_une_phase_disparue_est_refuse() -> None:
    epreuve, inscriptions = epreuve_tiree(3, CHAMPIONNAT)
    disparue = phase(epreuve)
    Match.objects.all().delete()
    disparue_pk = disparue.pk
    phase(epreuve).delete()
    disparue.pk = disparue_pk

    with pytest.raises(SaisieRefusee, match="phase : n'existe plus"):
        departager(disparue, 1, inscriptions)


def test_un_double_forfait_en_finale_partage_la_premiere_place() -> None:
    epreuve, [un, deux, trois, quatre] = epreuve_tiree(4)
    gagner(epreuve, 1)
    gagner(epreuve, 2)

    forfait(match(epreuve, 3), "double")

    assert places(epreuve) == [(un.pk, 1, 2), (deux.pk, 1, 2), (trois.pk, 3, 4), (quatre.pk, 3, 4)]


def test_le_classement_ne_se_lit_qu_une_fois_le_tournoi_termine() -> None:
    epreuve, inscriptions = epreuve_tiree(4)
    par_les_tetes(epreuve, inscriptions)

    assert lecture.classement(epreuve) == []

    passer(epreuve.tournoi, "termine")

    lu = lecture.classement(epreuve)
    assert [(ligne.inscription.pk, ligne.de) for ligne in lu][:2] == [(inscriptions[0].pk, 1), (inscriptions[1].pk, 2)]
    assert len(lu) == 4


def test_les_matchs_joues_excluent_byes_forfaits_annules_et_tournois_caches() -> None:
    epreuve, _ = epreuve_tiree(5, DOUBLE)
    ouverture = next(m for m in matchs(epreuve) if m.etat == "a-venir" and m.camp_b_id)
    forfait(ouverture, "a")
    assert list(lecture.joues()) == []

    par_les_tetes(epreuve, list(Inscription.objects.order_by("tete_de_serie")))

    joues = list(lecture.joues())
    etats = {m.etat for m in matchs(epreuve)}
    assert {"exempte", "annule"} <= etats
    assert {m.etat for m in joues} == {"termine"}
    assert ouverture.pk not in {m.pk for m in joues}
    assert len(joues) == len([m for m in matchs(epreuve) if m.etat == "termine"]) - 1
    for statut in ("brouillon", "annule"):
        passer(epreuve.tournoi, statut)
        assert list(lecture.joues()) == []


def test_la_lecture_passe_les_lignes_au_moteur() -> None:
    epreuve, inscriptions = epreuve_tiree(6, poules(2, 1), SIMPLE)

    resolution = lecture.resolution(phase(epreuve))

    assert resolution.jouables == {m.cle for m in matchs(epreuve)}
    assert not resolution.finie
    tables = lecture.tables(phase(epreuve))
    assert sorted(tables) == [1, 2]
    assert [len(lignes) for lignes in tables.values()] == [3, 3]
    # Une phase non tirée ou à élimination n'a pas de table
    assert lecture.tables(phase(epreuve, 2)) == {}
    assert lecture.resolution(phase(epreuve, 2)).camps == {}
    par_les_tetes(epreuve, inscriptions)
    assert lecture.tables(phase(epreuve, 2)) == {}


def test_les_matchs_annules_par_une_disqualification_ne_sont_plus_a_jouer() -> None:
    epreuve, [un, *_] = epreuve_tiree(4, CHAMPIONNAT)

    disqualifier(un)

    siens = {m.cle for m in matchs(epreuve) if un.pk in (m.camp_a_id, m.camp_b_id)}
    autres = [m.cle for m in matchs(epreuve) if m.cle not in siens]
    assert (len(siens), len(autres)) == (3, 3)
    resolution = lecture.resolution(phase(epreuve))
    assert (set(resolution.jouables), resolution.finie) == (set(autres), False)
    for cle in autres:
        gagner(epreuve, cle)
    resolution = lecture.resolution(phase(epreuve))
    assert (set(resolution.jouables), resolution.finie) == (set(), True)


def test_des_poules_a_l_elimination_les_camps_et_le_classement_sont_ceux_attendus() -> None:
    """Poules {1, 4, 5} et {2, 3, 6}, deux qualifiés chacune : 1 et 4, 2 et 3."""
    epreuve, inscriptions = epreuve_tiree(6, poules(2, 2), SIMPLE)
    un, deux, trois, quatre, cinq, six = (inscription.pk for inscription in inscriptions)
    par_les_tetes(epreuve, inscriptions)

    def camps_de_la_phase() -> list[tuple[int | None, int | None]]:
        return [camps(m) for m in matchs(epreuve, 2)]

    # Aucune demie n'oppose deux joueurs d'une même poule
    assert camps_de_la_phase() == [(un, trois), (deux, quatre), (None, None)]

    gagner(epreuve, 1, "b", ordre=2)
    gagner(epreuve, 2, "a", ordre=2)

    assert camps_de_la_phase() == [(un, trois), (deux, quatre), (trois, deux)]

    gagner(epreuve, 3, "b", ordre=2)

    assert places(epreuve) == [
        (deux, 1, 1),
        (trois, 2, 2),
        (un, 3, 4),
        (quatre, 3, 4),
        (cinq, 5, 6),
        (six, 5, 6),
    ]


def test_la_phase_suivante_separe_les_joueurs_d_une_meme_poule() -> None:
    """Trois poules, six qualifiés : les têtes de série seules opposeraient 3 et 4, de la même poule."""
    epreuve, inscriptions = epreuve_tiree(9, poules(3, 2), SIMPLE)
    poule = {camp: m.groupe for m in matchs(epreuve) for camp in camps(m)}

    par_les_tetes(epreuve, inscriptions)

    joues_d_entree = [(a, b) for a, b in map(camps, matchs(epreuve, 2)) if a is not None and b is not None]
    assert len(joues_d_entree) == 2
    assert all(poule[a] != poule[b] for a, b in joues_d_entree)
