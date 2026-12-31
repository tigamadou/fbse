"""Configurer, tirer, annuler ; et les inscriptions figées une fois l'épreuve tirée."""

from collections.abc import Callable
from typing import Any

import pytest

from apps.inscriptions.models import Inscription
from apps.inscriptions.services import (
    InscriptionRefusee,
    inscrire,
    modifier_alignement,
    placer,
    pointer,
    retirer,
)
from apps.inscriptions.tests.concurrence import devancer
from apps.inscriptions.tests.fabriques import creer_inscription
from apps.joueurs.tests.fabriques import creer_joueur
from apps.matchs.models import Match, Phase
from apps.matchs.services import (
    DonneesPhase,
    SaisieRefusee,
    annuler_tirage,
    configurer,
    tirer,
)
from apps.matchs.tests.aides import DOUBLE, SIMPLE, camps, epreuve_tiree, matchs, passer, releve
from apps.matchs.tests.fabriques import creer_epreuve_inscrite
from apps.tournois.models import Tournoi, TournoiJeu
from apps.tournois.services import changer_statut

pytestmark = pytest.mark.django_db

PETITE = DonneesPhase(format="simple", manches=3, manches_finale=5, petite_finale=True)


def refuse(motif: str, agir: Callable[[], object], erreur: type[Exception] = SaisieRefusee) -> None:
    avant = releve()
    with pytest.raises(erreur, match=motif):
        agir()
    assert releve() == avant


@pytest.mark.parametrize(("reglage", "attendus"), [(PETITE, 16), (DOUBLE, 31)], ids=["simple", "double"])
def test_treize_participants_numeros_contigus_et_byes_aux_mieux_classes(reglage: DonneesPhase, attendus: int) -> None:
    epreuve, inscriptions = epreuve_tiree(13, reglage)

    tous = matchs(epreuve)

    assert [m.numero for m in tous] == list(range(1, attendus + 1))
    assert {m.tournoi_id for m in tous} == {epreuve.tournoi_id}
    premier_tour = [m for m in tous if m.tableau == "gagnants" and m.tour == 1]
    exempts = [m for m in premier_tour if m.etat == "exempte"]
    assert {m.camp_a_id or m.camp_b_id for m in exempts} == {i.pk for i in inscriptions[:3]}
    assert {m.etat for m in premier_tour if m not in exempts} == {"a-venir"}
    phase = Phase.objects.get()
    assert (phase.etat, phase.tiree_le is not None) == ("en-cours", True)
    assert TournoiJeu.objects.get().tirage_le is not None


def test_une_meme_graine_redonne_le_meme_tableau() -> None:
    epreuve, _ = creer_epreuve_inscrite(13)
    configurer(epreuve, [SIMPLE])

    def tableau(graine: int | None) -> list[tuple[int, int | None, int | None]]:
        tirer(epreuve, graine=graine)
        return [(m.numero, *camps(m)) for m in matchs(epreuve)]

    premier = tableau(7)

    assert tableau(8) != premier
    assert tableau(7) == premier
    # Sans graine, le tirage est fait quand même
    assert [numero for numero, *_ in tableau(None)] == list(range(1, 16))


def test_les_tetes_de_serie_precedent_les_autres() -> None:
    epreuve, inscriptions = creer_epreuve_inscrite(8)
    Inscription.objects.filter(pk=inscriptions[5].pk).update(tete_de_serie=1)
    Inscription.objects.filter(pk=inscriptions[2].pk).update(tete_de_serie=2)
    configurer(epreuve, [SIMPLE])

    tirer(epreuve, graine=3)

    finale = [m for m in matchs(epreuve) if m.tour == 1]
    assert finale[0].camp_a_id == inscriptions[5].pk
    assert finale[-1].camp_a_id == inscriptions[2].pk


def test_seules_les_inscriptions_comptees_sont_tirees() -> None:
    epreuve, inscriptions = creer_epreuve_inscrite(5)
    Inscription.objects.filter(pk=inscriptions[0].pk).update(etat="retiree")
    Inscription.objects.filter(pk=inscriptions[1].pk).update(etat="presente")
    configurer(epreuve, [SIMPLE])

    tirer(epreuve, graine=1)

    tires = {camp for m in matchs(epreuve) if m.tour == 1 for camp in camps(m)} - {None}
    assert tires == {i.pk for i in inscriptions[1:]}


def test_le_second_jeu_est_numerote_a_la_suite_et_un_retirage_garde_les_numeros() -> None:
    premiere, _ = epreuve_tiree(4)
    seconde = TournoiJeu.objects.create(tournoi=premiere.tournoi, jeu=creer_epreuve_inscrite(0)[0].jeu, ordre=2)
    for _ in range(4):
        creer_inscription(seconde)
    configurer(seconde, [SIMPLE])

    tirer(seconde, graine=1)
    tirer(premiere, graine=2)
    tirer(seconde, graine=2)

    assert [m.numero for m in matchs(premiere)] == [1, 2, 3]
    assert [m.numero for m in matchs(seconde)] == [4, 5, 6]


def test_un_retirage_a_moins_de_participants_ne_laisse_aucun_match_de_trop() -> None:
    epreuve, inscriptions = epreuve_tiree(5)
    Inscription.objects.filter(pk__in=[i.pk for i in inscriptions[2:]]).update(etat="retiree")

    tirer(epreuve, graine=1)

    assert [(m.numero, *camps(m)) for m in matchs(epreuve)] == [(1, inscriptions[0].pk, inscriptions[1].pk)]


@pytest.mark.parametrize("statut", ["a-venir", "inscriptions-ouvertes", "en-cours"])
def test_un_tournoi_non_commence_ou_en_cours_se_tire(statut: str) -> None:
    epreuve, _ = epreuve_tiree(4, statut=statut)

    assert len(matchs(epreuve)) == 3


@pytest.mark.parametrize("statut", ["brouillon", "termine", "annule"])
def test_les_autres_statuts_ne_se_tirent_pas(statut: str) -> None:
    # Le statut se juge avant les phases : un tournoi terminé n'en a plus à tirer
    epreuve, _ = creer_epreuve_inscrite(4)
    passer(epreuve.tournoi, statut)

    refuse("tirage : le statut du tournoi", lambda: tirer(epreuve))


def test_un_tirage_demande_des_phases_et_un_nombre_permis() -> None:
    epreuve, _ = creer_epreuve_inscrite(5)

    refuse("phases : aucune phase configurée", lambda: tirer(epreuve))

    configurer(epreuve, [DonneesPhase(format="poules", manches=3, poules=2, qualifies=1), SIMPLE])
    refuse("phases : Chaque poule réunit", lambda: tirer(epreuve))


def test_un_tirage_commence_ne_se_refait_ni_ne_s_annule() -> None:
    epreuve, _ = epreuve_tiree(4)
    Match.objects.filter(pk=matchs(epreuve)[0].pk).update(etat="en-direct")

    refuse("tirage : des matchs ont commencé", lambda: tirer(epreuve))
    refuse("tirage : des matchs ont commencé", lambda: annuler_tirage(epreuve))


def test_annuler_le_tirage_efface_les_matchs_et_rouvre_les_inscriptions() -> None:
    epreuve, _ = epreuve_tiree(4)

    annuler_tirage(epreuve)

    assert not Match.objects.exists()
    assert list(Phase.objects.values_list("etat", "tiree_le")) == [("a-tirer", None)]
    assert TournoiJeu.objects.get().tirage_le is None
    refuse("tirage : aucun tirage", lambda: annuler_tirage(epreuve))


def test_configurer_remplace_toutes_les_phases() -> None:
    epreuve, _ = creer_epreuve_inscrite(0)
    configurer(epreuve, [SIMPLE])

    phases = configurer(epreuve, [DonneesPhase(format="poules", manches=3, poules=2, qualifies=2), DOUBLE])

    assert [(p.ordre, p.format, p.poules, p.qualifies, p.etat) for p in phases] == [
        (1, "poules", 2, 2, "a-tirer"),
        (2, "double", 1, 0, "a-tirer"),
    ]
    assert list(Phase.objects.order_by("ordre")) == phases


@pytest.mark.parametrize("statut", ["termine", "annule"])
def test_configurer_refuse_un_tournoi_fini(statut: str) -> None:
    epreuve, _ = creer_epreuve_inscrite(4, statut=statut)

    refuse("phases : le statut du tournoi", lambda: configurer(epreuve, [SIMPLE]))


def test_configurer_refuse_un_enchainement_interdit_et_une_epreuve_tiree() -> None:
    epreuve, _ = creer_epreuve_inscrite(4)

    refuse("phases : Cet enchaînement", lambda: configurer(epreuve, [SIMPLE, SIMPLE]))

    configurer(epreuve, [SIMPLE])
    tirer(epreuve, graine=1)
    refuse("epreuve : le tirage est fait", lambda: configurer(epreuve, [DOUBLE]))


def test_une_epreuve_disparue_est_refusee() -> None:
    epreuve, _ = creer_epreuve_inscrite(0)
    TournoiJeu.objects.filter(pk=epreuve.pk).delete()

    with pytest.raises(SaisieRefusee, match="epreuve : n'existe plus"):
        configurer(epreuve, [SIMPLE])


def inscription_en_team(**reglages: Any) -> tuple[TournoiJeu, list[Inscription]]:
    return creer_epreuve_inscrite(2, "teams", statut="a-venir", **reglages)


@pytest.mark.parametrize(
    "ecrire",
    [
        lambda i: inscrire(i.epreuve, joueur=creer_joueur(), origine="federation"),
        retirer,
        lambda i: placer(i, 1),
    ],
    ids=["inscrire", "retirer", "placer"],
)
def test_une_epreuve_tiree_fige_ses_inscriptions(ecrire: Callable[[Inscription], object]) -> None:
    epreuve, inscriptions = creer_epreuve_inscrite(2, statut="a-venir")
    autre = creer_inscription()
    configurer(epreuve, [SIMPLE])
    tirer(epreuve, graine=1)
    lue = Inscription.objects.get(pk=inscriptions[0].pk)

    refuse("epreuve : le tirage est fait", lambda: ecrire(lue), InscriptionRefusee)

    ecrire(autre)
    annuler_tirage(epreuve)
    ecrire(Inscription.objects.get(pk=inscriptions[0].pk))


def test_une_epreuve_tiree_fige_les_reactivations_et_les_alignements() -> None:
    epreuve, [premiere, _] = inscription_en_team()
    configurer(epreuve, [SIMPLE])
    tirer(epreuve, graine=1)

    refuse("epreuve : le tirage est fait", lambda: modifier_alignement(premiere, []), InscriptionRefusee)
    Inscription.objects.filter(pk=premiere.pk).update(etat="retiree")
    refuse(
        "epreuve : le tirage est fait",
        lambda: inscrire(epreuve, team=premiere.team, origine="federation"),
        InscriptionRefusee,
    )


def test_une_epreuve_tiree_se_pointe_encore() -> None:
    _, inscriptions = epreuve_tiree(2)

    assert pointer(Inscription.objects.get(pk=inscriptions[0].pk)).etat == "presente"


@pytest.mark.django_db(transaction=True)
def test_un_tirage_attend_une_inscription_en_cours_et_la_compte() -> None:
    epreuve, _ = creer_epreuve_inscrite(3, statut="a-venir")
    configurer(epreuve, [SIMPLE])
    joueur = creer_joueur()

    erreur = devancer(lambda: inscrire(epreuve, joueur=joueur, origine="federation"), lambda: tirer(epreuve, graine=1))

    assert erreur is None
    assert Tournoi.objects.count() == 1
    nouvelle = Inscription.objects.get(joueur=joueur)
    assert nouvelle.pk in {camp for m in matchs(epreuve) for camp in camps(m)}


def test_des_phases_videes_laissent_le_tournoi_se_terminer() -> None:
    epreuve, _ = creer_epreuve_inscrite(1, statut="en-cours")
    configurer(epreuve, [SIMPLE])
    refuse("phases : ", lambda: tirer(epreuve))

    assert configurer(epreuve, []) == []

    assert not Phase.objects.exists()
    changer_statut(epreuve.tournoi, "termine")
    assert Tournoi.objects.get().statut == "termine"
