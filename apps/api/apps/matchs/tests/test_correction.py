"""Réécrire un résultat : ce qui en dépend est recalculé, ce qui a commencé ne s'efface que sur demande."""

from collections.abc import Callable
from functools import partial
from typing import Any

import pytest
from django.core.files.storage import storages

from apps.images.tests.fabriques import octets_image
from apps.matchs import lecture
from apps.matchs.models import Correction, Manche, Match, TirageAuSort
from apps.matchs.services import (
    DonneesManche,
    DonneesPhase,
    DonneesScore,
    SaisieConcurrente,
    SaisieRefusee,
    SuitesCommencees,
    departager,
    envoyer_capture,
    mettre_en_direct,
    saisir,
    suites,
)
from apps.matchs.tests.aides import (
    DOUBLE,
    camps,
    cycle,
    epreuve_tiree,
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
from apps.tournois.services import changer_statut

pytestmark = pytest.mark.django_db

POULES = DonneesPhase(format="poules", manches=1, poules=2, qualifies=1)
FINALE = DonneesPhase(format="simple", manches=1)
CHAMPIONNAT = DonneesPhase(format="championnat", manches=1)
MOTIF = "Score mal reporté"


def refuse(motif: str, agir: Callable[[], object], erreur: type[Exception] = SaisieRefusee) -> Any:
    avant = releve()
    with pytest.raises(erreur, match=motif) as leve:
        agir()
    assert releve() == avant
    return leve.value


def numeros(matchs_: list[Match]) -> list[int]:
    return [m.numero for m in matchs_]


def huit(*joues: int) -> TournoiJeu:
    """Élimination simple à huit : quarts 1 à 4, demies 5 et 6, finale 7."""
    epreuve, _ = epreuve_tiree(8)
    for cle in joues:
        gagner(epreuve, cle)
    return epreuve


def test_un_suivant_non_commence_se_recalcule_sans_accord() -> None:
    epreuve = huit(1, 2)
    demie = match(epreuve, 5)

    corrige = gagner(epreuve, 1, "b")

    assert camps(match(epreuve, 5)) == (corrige.camp_b_id, demie.camp_b_id)
    assert match(epreuve, 5).version == demie.version + 1
    assert corrige.corrige_le is not None


def test_une_correction_refuse_d_effacer_sans_accord_puis_n_efface_que_les_concernes() -> None:
    epreuve = huit(1, 2, 3, 4, 5, 6, 7)
    voisine = match(epreuve, 6)

    leve = refuse("suites : ", lambda: gagner(epreuve, 1, "b"), SuitesCommencees)

    assert numeros(leve.matchs) == [5, 7]
    assert numeros(suites(match(epreuve, 1))) == [5, 7]
    assert leve.matchs[0].etat == "termine"

    gagner(epreuve, 1, "b", effacer_suites=True)

    demie, finale = match(epreuve, 5), match(epreuve, 7)
    assert (demie.etat, demie.score_a, demie.vainqueur, demie.numero) == ("a-venir", None, "", 5)
    assert demie.camp_a_id == match(epreuve, 1).camp_b_id
    assert (finale.etat, finale.camp_a_id, finale.camp_b_id) == ("a-venir", None, voisine.camp_a_id)
    assert (match(epreuve, 6).version, match(epreuve, 6).score_a) == (voisine.version, 2)
    assert list(Correction.objects.values_list("effaces", flat=True)) == [[5, 7]]


def test_en_double_le_perdant_corrige_change_aussi_de_place() -> None:
    epreuve, [un, deux, trois, quatre] = epreuve_tiree(4, DOUBLE)
    for cle in (1, 2, 3, 4):
        gagner(epreuve, cle)

    leve = refuse("suites : ", lambda: gagner(epreuve, 1, "b"), SuitesCommencees)
    assert numeros(leve.matchs) == [3, 4]

    gagner(epreuve, 1, "b", effacer_suites=True)

    assert camps(match(epreuve, 3)) == (quatre.pk, deux.pk)
    assert camps(match(epreuve, 4)) == (un.pk, trois.pk)
    assert [match(epreuve, cle).etat for cle in (2, 3, 4)] == ["termine", "a-venir", "a-venir"]


def test_un_direct_en_aval_s_efface_aussi() -> None:
    epreuve = huit(1, 2)
    mettre_en_direct(match(epreuve, 5))

    refuse("suites : ", lambda: gagner(epreuve, 1, "b"), SuitesCommencees)
    gagner(epreuve, 1, "b", effacer_suites=True)

    assert match(epreuve, 5).etat == "a-venir"
    assert not Tournoi.objects.get().en_direct


def test_le_detail_seul_ne_touche_rien_en_aval() -> None:
    epreuve = huit(1, 2, 5)
    demie = match(epreuve, 5)
    joue = match(epreuve, 1)
    manches = [DonneesManche(vainqueur="a", score_a=3), DonneesManche(vainqueur="a")]

    saisir(joue, DonneesScore(a=2, b=0, manches=manches), version=joue.version)

    assert (match(epreuve, 5).version, match(epreuve, 5).etat) == (demie.version, "termine")
    assert Manche.objects.filter(match=joue).count() == 2
    [trace] = Correction.objects.all()
    assert trace.avant == {"score_a": 2, "score_b": 0, "forfait": "", "vainqueur": "a", "manches": []}
    assert (trace.motif, trace.effaces) == ("", [])

    relu = match(epreuve, 1)
    saisir(relu, DonneesScore(a=2, b=1), version=relu.version)

    assert match(epreuve, 5).version == demie.version
    assert not Manche.objects.exists()
    assert Correction.objects.last().avant["manches"][0] == {  # type: ignore[union-attr]
        "vainqueur": "a",
        "score_a": 3,
        "score_b": None,
        "personnage_a": "",
        "personnage_b": "",
    }


def test_la_capture_d_un_match_efface_disparait(django_capture_on_commit_callbacks: Any) -> None:
    epreuve = huit(1, 2)
    demie = match(epreuve, 5)
    image = envoyer_capture(octets_image())
    with django_capture_on_commit_callbacks(execute=True):
        publie = saisir(
            demie,
            DonneesScore(a=2, b=0, capture=image, capture_publique=True, manches=[DonneesManche(vainqueur="a")] * 2),
            version=demie.version,
        )
    assert publie.capture is not None
    dossier = publie.capture.dossier

    with django_capture_on_commit_callbacks(execute=True):
        gagner(epreuve, 1, "b", effacer_suites=True)

    efface = match(epreuve, 5)
    assert (efface.capture_id, efface.capture_publique) == (None, False)
    assert not storages["public"].exists(f"{dossier}/partage.jpg")
    assert not Manche.objects.exists()


def test_la_correction_de_la_grande_finale_annule_le_second_match() -> None:
    epreuve, _ = epreuve_tiree(4, DOUBLE)
    for cle in (1, 2, 3, 4, 5):
        gagner(epreuve, cle)
    gagner(epreuve, 6, "b")
    gagner(epreuve, 7)

    leve = refuse("suites : ", lambda: gagner(epreuve, 6, "a"), SuitesCommencees)
    assert numeros(leve.matchs) == [7]

    gagner(epreuve, 6, "a", effacer_suites=True)

    second = match(epreuve, 7)
    assert (second.etat, second.score_a, *camps(second)) == ("annule", None, None, None)
    assert phase(epreuve).etat == "finie"


def deux_phases() -> tuple[TournoiJeu, list[int]]:
    """Poules {1, 4, 5} et {2, 3, 6}, un qualifié chacune : la finale est jouée."""
    epreuve, inscriptions = epreuve_tiree(6, POULES, FINALE)
    par_les_tetes(epreuve, inscriptions)
    par_les_tetes(epreuve, inscriptions, 2)
    return epreuve, [inscription.pk for inscription in inscriptions]


def de_poule(epreuve: TournoiJeu, un: int, deux: int) -> Match:
    return next(m for m in matchs(epreuve) if {m.camp_a_id, m.camp_b_id} == {un, deux})


def renverser(epreuve: TournoiJeu, un: int, deux: int, **options: Any) -> Match:
    """Le second des deux gagne désormais."""
    joue = de_poule(epreuve, un, deux)
    return gagner(epreuve, joue.cle, "a" if joue.camp_a_id == deux else "b", **options)


def test_une_correction_qui_ne_change_pas_les_qualifies_laisse_la_phase_suivante() -> None:
    epreuve, ids = deux_phases()
    finale = match(epreuve, 1, 2)

    renverser(epreuve, ids[3], ids[4])

    assert match(epreuve, 1, 2).version == finale.version
    assert match(epreuve, 1, 2).etat == "termine"


def test_un_qualifie_change_refait_la_phase_suivante_en_gardant_ses_numeros() -> None:
    epreuve, ids = deux_phases()
    finale = match(epreuve, 1, 2)

    leve = refuse("suites : ", lambda: renverser(epreuve, ids[0], ids[3]), SuitesCommencees)
    assert numeros(leve.matchs) == [finale.numero]
    assert numeros(suites(de_poule(epreuve, ids[0], ids[3]))) == [finale.numero]

    renverser(epreuve, ids[0], ids[3], effacer_suites=True)

    refaite = match(epreuve, 1, 2)
    assert (refaite.pk, refaite.numero, refaite.etat) == (finale.pk, finale.numero, "a-venir")
    assert {refaite.camp_a_id, refaite.camp_b_id} == {ids[3], ids[1]}


def test_une_egalite_nee_d_une_correction_suspend_la_phase_suivante() -> None:
    epreuve, ids = deux_phases()
    finale = match(epreuve, 1, 2)

    renverser(epreuve, ids[0], ids[4], effacer_suites=True)

    assert (phase(epreuve).etat, phase(epreuve, 2).etat, phase(epreuve, 2).tiree_le) == (
        "a-departager",
        "a-tirer",
        None,
    )
    suspendue = match(epreuve, 1, 2)
    assert (suspendue.numero, suspendue.etat, suspendue.score_a) == (finale.numero, "a-venir", None)
    assert suspendue.version == finale.version + 1
    assert (suspendue.origine_a_genre, suspendue.origine_a_valeur, *camps(suspendue)) == (
        "participant",
        None,
        None,
        None,
    )
    assert lecture.tables(phase(epreuve, 2)) == {}
    assert not lecture.classement(epreuve)

    poule = lecture.tables(phase(epreuve))[1]
    ex_aequo = [TournoiJeu.objects.get().inscriptions.get(pk=ligne.participant) for ligne in poule]
    departager(phase(epreuve), 1, ex_aequo)

    reprise = match(epreuve, 1, 2)
    assert (reprise.numero, reprise.etat) == (finale.numero, "a-venir")
    assert ex_aequo[0].pk in camps(reprise)


def test_un_nouveau_tirage_au_sort_ne_change_pas_une_phase_commencee() -> None:
    epreuve, inscriptions = epreuve_tiree(6, POULES, FINALE)
    premiere = [inscriptions[0], inscriptions[3], inscriptions[4]]
    cycle(epreuve, *premiere)
    for joue in matchs(epreuve):
        if joue.groupe == 2:
            gagner(epreuve, joue.cle)
    departager(phase(epreuve), 1, premiere)
    gagner(epreuve, 1, ordre=2)

    refuse("suites : ", lambda: departager(phase(epreuve), 1, premiere[::-1]), SuitesCommencees)

    # Le même qualifié : rien à effacer
    departager(phase(epreuve), 1, [premiere[0], premiere[2], premiere[1]])
    assert match(epreuve, 1, 2).etat == "termine"


def test_corriger_une_poule_efface_son_tirage_au_sort_si_le_resultat_change() -> None:
    epreuve, [un, deux, trois] = epreuve_tiree(3, CHAMPIONNAT)
    cycle(epreuve, un, deux, trois)
    departager(phase(epreuve), 1, [un, deux, trois])

    gagner_entre(epreuve, un, deux)
    assert TirageAuSort.objects.count() == 3

    gagner_entre(epreuve, deux, un)
    assert not TirageAuSort.objects.exists()
    assert phase(epreuve).etat == "finie"


def test_la_confirmation_est_refusee_si_un_match_a_commence_depuis_la_liste() -> None:
    epreuve = huit(1, 2, 3, 4, 5)
    lu = match(epreuve, 1)
    refuse("suites : ", lambda: saisir(lu, DonneesScore(a=0, b=2), version=lu.version), SuitesCommencees)

    gagner(epreuve, 6)
    gagner(epreuve, 7)

    refuse(
        "version : ",
        lambda: saisir(lu, DonneesScore(a=0, b=2), version=lu.version, effacer_suites=True),
        SaisieConcurrente,
    )


def test_un_depart_dans_la_phase_suivante_date_les_matchs_de_la_precedente() -> None:
    epreuve, inscriptions = epreuve_tiree(6, POULES, FINALE)
    par_les_tetes(epreuve, inscriptions)
    lus = matchs(epreuve)

    mettre_en_direct(match(epreuve, 1, 2))

    assert [m.version for m in matchs(epreuve)] == [m.version + 1 for m in lus]


def terminer(epreuve: TournoiJeu) -> None:
    passer(epreuve.tournoi, "termine")


def test_apres_la_fin_un_motif_est_exige_et_la_correction_est_datee() -> None:
    epreuve, inscriptions = epreuve_tiree(4)
    par_les_tetes(epreuve, inscriptions)
    terminer(epreuve)
    avant = [ligne.inscription_id for ligne in lecture.classement(epreuve)]

    refuse("motif : obligatoire après la fin", lambda: gagner(epreuve, 3, "b"))
    refuse("motif : 300 caractères au plus", lambda: gagner(epreuve, 3, "b", motif="x" * 301))
    refuse("motif : le HTML est interdit", lambda: gagner(epreuve, 3, "b", motif="<i>"))

    gagner(epreuve, 3, "b", motif=f" {MOTIF} ")

    assert [ligne.inscription_id for ligne in lecture.classement(epreuve)][:2] == [avant[1], avant[0]]
    assert Tournoi.objects.get().corrige_le is not None
    assert Correction.objects.get().motif == MOTIF
    assert match(epreuve, 3).corrige_le is not None


def test_apres_la_fin_on_ne_laisse_ni_match_a_jouer_ni_egalite() -> None:
    epreuve, inscriptions = epreuve_tiree(4)
    par_les_tetes(epreuve, inscriptions)
    terminer(epreuve)

    for accord in (False, True):
        refuse(
            "statut : rouvrir d'abord le tournoi",
            partial(gagner, epreuve, 1, "b", motif=MOTIF, effacer_suites=accord),
        )


def test_apres_la_fin_une_correction_qui_cree_une_egalite_est_refusee() -> None:
    epreuve, [un, deux, trois] = epreuve_tiree(3, CHAMPIONNAT)
    gagner_entre(epreuve, un, deux)
    gagner_entre(epreuve, deux, trois)
    gagner_entre(epreuve, un, trois)
    terminer(epreuve)

    refuse("statut : rouvrir d'abord le tournoi", lambda: gagner_entre(epreuve, trois, un, motif=MOTIF))


def test_apres_la_fin_on_ne_saisit_qu_une_correction() -> None:
    epreuve, _ = epreuve_tiree(4, DOUBLE)
    for cle in (1, 2, 3, 4, 5, 6):
        gagner(epreuve, cle)
    terminer(epreuve)

    annule = match(epreuve, 7)

    refuse(
        "statut : le tournoi n'est pas en cours",
        lambda: saisir(annule, DonneesScore(a=2), version=annule.version),
    )


def test_une_phase_suspendue_garde_ses_byes() -> None:
    trois_poules = DonneesPhase(format="poules", manches=1, poules=3, qualifies=1)
    epreuve, inscriptions = epreuve_tiree(9, trois_poules, FINALE)
    par_les_tetes(epreuve, inscriptions)
    [bye] = [m for m in matchs(epreuve, 2) if m.etat == "exempte"]

    renverser(epreuve, inscriptions[0].pk, inscriptions[6].pk)

    suspendu = match(epreuve, bye.cle, 2)
    assert (suspendu.etat, suspendu.numero, *camps(suspendu)) == ("exempte", bye.numero, None, None)


@pytest.mark.parametrize(
    "terminer_une_fois",
    [lambda tournoi: changer_statut(tournoi, "termine"), lambda tournoi: passer(tournoi, "termine")],
    ids=["service", "reprise-d-avant"],
)
def test_apres_une_reouverture_une_correction_garde_motif_et_date(
    terminer_une_fois: Callable[[Tournoi], object],
) -> None:
    epreuve, inscriptions = epreuve_tiree(4)
    par_les_tetes(epreuve, inscriptions)
    terminer_une_fois(epreuve.tournoi)
    changer_statut(epreuve.tournoi, "en-cours")

    refuse("motif : obligatoire après la fin", lambda: gagner(epreuve, 1, "b", effacer_suites=True))
    assert Tournoi.objects.get().corrige_le is None

    gagner(epreuve, 1, "b", effacer_suites=True, motif=MOTIF)
    gagner(epreuve, 3)
    changer_statut(epreuve.tournoi, "termine")

    assert Tournoi.objects.get().corrige_le is not None
    assert Correction.objects.get().motif == MOTIF


def test_la_premiere_saisie_apres_une_reouverture_ne_demande_pas_de_motif() -> None:
    epreuve, inscriptions = epreuve_tiree(4)
    par_les_tetes(epreuve, inscriptions)
    changer_statut(epreuve.tournoi, "termine")
    changer_statut(epreuve.tournoi, "en-cours")
    gagner(epreuve, 1, "b", effacer_suites=True, motif=MOTIF)

    # La finale effacée se rejoue : ce n'est pas une correction
    assert gagner(epreuve, 3).etat == "termine"


def test_les_tirages_au_sort_d_une_poule_suivante_refaite_sont_effaces() -> None:
    """Poules, poules, élimination : les qualifiés changent, la poule qui les reçoit repart sans tirage."""
    premieres = DonneesPhase(format="poules", manches=1, poules=2, qualifies=3)
    secondes = DonneesPhase(format="poules", manches=1, poules=2, qualifies=1)
    epreuve, inscriptions = epreuve_tiree(8, premieres, secondes, FINALE)
    par_les_tetes(epreuve, inscriptions)
    # Les poules des secondes réunissent les têtes 1, 3, 5 et 2, 4, 6 : chacun y bat le suivant
    for groupe, tetes in ((1, (0, 2, 4)), (2, (1, 3, 5))):
        ex_aequo = [inscriptions[k] for k in tetes]
        for gagnant, perdant in zip(ex_aequo, ex_aequo[1:] + ex_aequo[:1], strict=True):
            joue = next(m for m in matchs(epreuve, 2) if {m.camp_a_id, m.camp_b_id} == {gagnant.pk, perdant.pk})
            gagner(epreuve, joue.cle, "a" if joue.camp_a_id == gagnant.pk else "b", ordre=2)
        departager(phase(epreuve, 2), groupe, ex_aequo)
    assert TirageAuSort.objects.filter(phase=phase(epreuve, 2)).count() == 6

    # La tête 8 passe devant la tête 5 : elle prend sa place dans la poule 1
    renverser(epreuve, inscriptions[4].pk, inscriptions[7].pk, effacer_suites=True)

    assert inscriptions[7].pk in {camp for m in matchs(epreuve, 2) if m.groupe == 1 for camp in camps(m)}
    assert not TirageAuSort.objects.filter(phase=phase(epreuve, 2), groupe=1).exists()
    assert TirageAuSort.objects.filter(phase=phase(epreuve, 2), groupe=2).count() == 3


def test_une_premiere_saisie_ne_date_aucune_correction() -> None:
    epreuve = huit()

    gagner(epreuve, 1)

    assert match(epreuve, 1).corrige_le is None
    assert Tournoi.objects.get().corrige_le is None


def test_une_correction_pendant_le_tournoi_ne_date_que_le_match() -> None:
    epreuve = huit(1)

    gagner(epreuve, 1, "b")

    assert match(epreuve, 1).corrige_le is not None
    assert Tournoi.objects.get().corrige_le is None


def tirage_de_la_poule(epreuve: TournoiJeu, groupe: int) -> list[tuple[int, int, int]]:
    lignes = TirageAuSort.objects.filter(phase=phase(epreuve), groupe=groupe).order_by("rang")
    return list(lignes.values_list("pk", "inscription_id", "rang"))


def test_corriger_puis_redepartager_une_poule_garde_le_tirage_de_l_autre() -> None:
    """Poules {1, 4, 5} et {2, 3, 6} : chacune finit à égalité."""
    epreuve, inscriptions = epreuve_tiree(6, POULES, FINALE)
    premiere = [inscriptions[0], inscriptions[3], inscriptions[4]]
    seconde = [inscriptions[1], inscriptions[2], inscriptions[5]]
    cycle(epreuve, *premiere)
    cycle(epreuve, *seconde)
    departager(phase(epreuve), 1, premiere)
    departager(phase(epreuve), 2, seconde)
    gardees = tirage_de_la_poule(epreuve, 1)
    assert len(gardees) == 3
    deux, trois, _ = seconde

    gagner_entre(epreuve, trois, deux)

    assert tirage_de_la_poule(epreuve, 2) == []
    assert tirage_de_la_poule(epreuve, 1) == gardees
    # L'égalité revient : le sort se refait, pour cette poule seule
    gagner_entre(epreuve, deux, trois)
    departager(phase(epreuve), 2, seconde[::-1])

    assert [inscription for _, inscription, _ in tirage_de_la_poule(epreuve, 2)] == [i.pk for i in seconde[::-1]]
    assert tirage_de_la_poule(epreuve, 1) == gardees
