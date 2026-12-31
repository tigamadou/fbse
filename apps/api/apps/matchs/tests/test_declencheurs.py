"""Ce que la base garantit, quel que soit le chemin : un tournoi terminé n'a aucun match à jouer."""

from collections.abc import Callable

import pytest
from django.db import IntegrityError, connection, transaction
from django.db.migrations.executor import MigrationExecutor

from apps.inscriptions.tests.concurrence import devancer
from apps.matchs.models import Match, Phase
from apps.matchs.services import DonneesPhase, configurer, mettre_en_direct
from apps.matchs.tests.aides import cycle, epreuve_tiree, gagner, match, par_les_tetes, passer
from apps.matchs.tests.fabriques import creer_epreuve_inscrite, creer_match, creer_phase
from apps.tournois.models import Tournoi
from apps.tournois.services import TournoiRefuse, changer_statut
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db

FIN = "tournois_matchs_restants"


def terminer_par_le_service(tournoi: Tournoi) -> None:
    changer_statut(tournoi, "termine")


def terminer_par_l_orm(tournoi: Tournoi) -> None:
    Tournoi.objects.filter(pk=tournoi.pk).update(statut="termine")


def terminer_en_sql(tournoi: Tournoi) -> None:
    with connection.cursor() as curseur:
        curseur.execute("UPDATE tournois_tournoi SET statut = 'termine' WHERE id = %s", [tournoi.pk])


def a_jouer() -> Tournoi:
    return epreuve_tiree(4)[0].tournoi


def en_direct() -> Tournoi:
    epreuve = epreuve_tiree(2)[0]
    mettre_en_direct(match(epreuve, 1))
    return epreuve.tournoi


def phase_non_tiree() -> Tournoi:
    epreuve, _ = epreuve_tiree(
        6, DonneesPhase(format="poules", manches=1, poules=2, qualifies=1), DonneesPhase(format="simple", manches=1)
    )
    return epreuve.tournoi


def phase_jamais_tiree() -> Tournoi:
    """Aucun match : seule la phase retient le tournoi."""
    epreuve, _ = creer_epreuve_inscrite(4, statut="en-cours")
    configurer(epreuve, [DonneesPhase(format="simple", manches=1)])
    assert not Match.objects.exists()
    return epreuve.tournoi


def egalite() -> Tournoi:
    epreuve, inscriptions = epreuve_tiree(3, DonneesPhase(format="championnat", manches=1))
    cycle(epreuve, *inscriptions)
    return epreuve.tournoi


@pytest.mark.parametrize("preparer", [a_jouer, en_direct, phase_non_tiree, phase_jamais_tiree, egalite])
def test_un_tournoi_ne_finit_pas_avec_un_match_ou_un_departage_en_attente(preparer: Callable[[], Tournoi]) -> None:
    tournoi = preparer()

    with pytest.raises(TournoiRefuse, match="statut : des matchs restent à jouer"):
        terminer_par_le_service(tournoi)
    for terminer in (terminer_par_l_orm, terminer_en_sql):
        with pytest.raises(IntegrityError, match=FIN), transaction.atomic():
            terminer(tournoi)

    assert Tournoi.objects.get().statut == "en-cours"


@pytest.mark.parametrize("terminer", [terminer_par_le_service, terminer_par_l_orm, terminer_en_sql])
def test_un_tournoi_tout_joue_finit_et_se_rouvre(terminer: Callable[[Tournoi], None]) -> None:
    epreuve, inscriptions = epreuve_tiree(4)
    par_les_tetes(epreuve, inscriptions)

    terminer(epreuve.tournoi)

    assert Tournoi.objects.get().statut == "termine"
    changer_statut(epreuve.tournoi, "en-cours")
    assert Tournoi.objects.get().statut == "en-cours"


def test_un_tournoi_sans_phase_finit() -> None:
    tournoi = creer_tournoi(statut="en-cours")

    changer_statut(tournoi, "termine")

    assert Tournoi.objects.get().statut == "termine"


def test_un_tournoi_ne_se_cree_pas_termine_avec_un_match_mais_se_cree_sans() -> None:
    assert creer_tournoi(statut="termine").statut == "termine"


@pytest.mark.parametrize("etat", ["a-venir", "en-direct"])
def test_un_tournoi_termine_ne_recoit_aucun_match_a_jouer(etat: str) -> None:
    epreuve = epreuve_tiree(2)[0]
    gagner(epreuve, 1)
    passer(epreuve.tournoi, "termine")

    with pytest.raises(IntegrityError, match="matchs_tournoi_termine"), transaction.atomic():
        Match.objects.filter(phase__epreuve=epreuve).update(etat=etat)
    with pytest.raises(IntegrityError, match="matchs_tournoi_termine"), transaction.atomic():
        creer_match(Phase.objects.get(), etat=etat)


def test_le_tournoi_d_un_match_est_celui_de_sa_phase() -> None:
    phase = creer_phase()

    with pytest.raises(IntegrityError, match="matchs_tournoi_incoherent"), transaction.atomic():
        creer_match(phase, tournoi=creer_tournoi())


def presque_fini() -> tuple[Tournoi, Match]:
    """Tout est joué ; rend aussi le match, encore tel qu'il est."""
    epreuve = epreuve_tiree(2)[0]
    gagner(epreuve, 1)
    return epreuve.tournoi, match(epreuve, 1)


def rouvrir(joue: Match) -> None:
    Match.objects.filter(pk=joue.pk).update(etat="a-venir")


@pytest.mark.django_db(transaction=True)
def test_terminer_attend_un_match_qui_redevient_a_jouer() -> None:
    tournoi, joue = presque_fini()

    erreur = devancer(lambda: rouvrir(joue), lambda: terminer_par_l_orm(tournoi))

    assert isinstance(erreur, IntegrityError), erreur
    assert FIN in str(erreur)


@pytest.mark.django_db(transaction=True)
def test_un_match_qui_redevient_a_jouer_attend_la_fin_du_tournoi() -> None:
    tournoi, joue = presque_fini()

    erreur = devancer(lambda: terminer_par_l_orm(tournoi), lambda: rouvrir(joue))

    assert isinstance(erreur, IntegrityError), erreur
    assert "matchs_tournoi_termine" in str(erreur)


def migrer(*cible: tuple[str, str]) -> None:
    executeur = MigrationExecutor(connection)
    executeur.migrate(list(cible) or executeur.loader.graph.leaf_nodes())


def declencheurs() -> set[str]:
    with connection.cursor() as curseur:
        curseur.execute("SELECT tgname FROM pg_trigger WHERE tgname LIKE 'matchs\\_%%'")
        return {nom for (nom,) in curseur.fetchall()}


@pytest.mark.django_db(transaction=True)
def test_la_migration_se_defait_et_se_refait() -> None:
    attendus = {"matchs_verifier_match", "matchs_verifier_fin"}
    assert declencheurs() == attendus

    migrer(("matchs", "0002_liens_bracket"))
    try:
        assert declencheurs() == set()
    finally:
        migrer()

    assert declencheurs() == attendus
