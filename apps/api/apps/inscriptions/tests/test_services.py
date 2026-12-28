"""Les écritures d'une inscription : ce qui passe, et les refus qui n'écrivent rien."""

from collections.abc import Sequence
from datetime import date, timedelta
from typing import Any

import pytest
from django.db import OperationalError, connection, models
from django.utils import timezone

from apps.inscriptions.models import Aligne, Inscription
from apps.inscriptions.services import InscriptionRefusee, inscrire
from apps.inscriptions.tests.concurrence import devancer
from apps.inscriptions.tests.fabriques import aligner, creer_epreuve, creer_inscription
from apps.joueurs.models import Joueur
from apps.joueurs.tests.concurrence import tenue
from apps.joueurs.tests.fabriques import creer_joueur
from apps.teams.models import Passage, Team
from apps.teams.tests.fabriques import creer_passage, creer_team
from apps.tournois.models import Tournoi, TournoiJeu

pytestmark = pytest.mark.django_db

STATUTS = list(Tournoi.Statut.values)
ADMIS = {
    "en-ligne": {"inscriptions-ouvertes"},
    "sur-place": {"a-venir", "inscriptions-ouvertes", "en-cours"},
    "federation": {"brouillon", "a-venir", "inscriptions-ouvertes", "en-cours", "termine"},
}


def releve() -> tuple[list[Any], list[Any]]:
    return (
        list(Inscription.objects.order_by("pk").values()),
        list(Aligne.objects.order_by("pk").values()),
    )


def membres(team: Team, nombre: int, **passage: Any) -> list[Joueur]:
    joueurs = [creer_joueur() for _ in range(nombre)]
    for joueur in joueurs:
        creer_passage(team, joueur, **passage)
    return joueurs


def composition(inscription: Inscription) -> list[tuple[int, bool, int]]:
    lignes = Aligne.objects.filter(inscription=inscription).order_by("ordre")
    return [(ligne.joueur_id, ligne.titulaire, ligne.ordre) for ligne in lignes]


def epreuve_de_teams(**champs: Any) -> TournoiJeu:
    champs.setdefault("remplacants", 1)
    champs.setdefault("statut", "inscriptions-ouvertes")
    return creer_epreuve("teams", **champs)


def inscrire_la_team(epreuve: TournoiJeu, team: Team, titulaires: Sequence[Joueur], **champs: Any) -> Inscription:
    return inscrire(epreuve, team=team, titulaires=titulaires, **({"origine": "federation"} | champs))


def passer_au(epreuve: TournoiJeu, statut: str) -> None:
    Tournoi.objects.filter(pk=epreuve.tournoi_id).update(statut=statut)


def retirer_en_base(inscription: Inscription) -> None:
    Inscription.objects.filter(pk=inscription.pk).update(etat="retiree")


def test_un_joueur_est_inscrit() -> None:
    epreuve, joueur = creer_epreuve(statut="inscriptions-ouvertes"), creer_joueur()

    rendue = inscrire(epreuve, joueur=joueur, origine="en-ligne", tete_de_serie=3)

    lue = Inscription.objects.get()
    assert rendue.pk == lue.pk
    assert (lue.epreuve, lue.joueur, lue.team) == (epreuve, joueur, None)
    assert (lue.etat, lue.origine, lue.tete_de_serie) == ("inscrite", "en-ligne", 3)


def test_une_team_est_inscrite_avec_ses_alignes_dans_l_ordre() -> None:
    epreuve, team = epreuve_de_teams(remplacants=2), creer_team()
    a, b, remplacant = membres(team, 3)

    inscription = inscrire(epreuve, team=team, titulaires=[b, a], remplacants=[remplacant], origine="en-ligne")

    assert inscription.team == team
    assert composition(inscription) == [(b.pk, True, 0), (a.pk, True, 1), (remplacant.pk, False, 2)]


def test_les_remplacants_sont_facultatifs_et_un_manager_s_aligne() -> None:
    epreuve, team = epreuve_de_teams(), creer_team()
    manager, entraineur = membres(team, 1, role="manager") + membres(team, 1, role="entraineur")

    inscription = inscrire_la_team(epreuve, team, [manager, entraineur])

    assert composition(inscription) == [(manager.pk, True, 0), (entraineur.pk, True, 1)]


@pytest.mark.parametrize("statut", STATUTS)
@pytest.mark.parametrize("origine", list(ADMIS))
def test_chaque_origine_a_ses_statuts(origine: str, statut: str) -> None:
    epreuve, joueur = creer_epreuve(statut=statut), creer_joueur()

    if statut in ADMIS[origine]:
        assert inscrire(epreuve, joueur=joueur, origine=origine).pk
        return
    with pytest.raises(InscriptionRefusee, match=r"^epreuve : "):
        inscrire(epreuve, joueur=joueur, origine=origine)
    assert not Inscription.objects.exists()


@pytest.mark.parametrize("ecoulee", [timedelta(days=1), timedelta()], ids=["passee", "a-l-instant"])
def test_la_cloture_ferme_l_inscription_en_ligne(ecoulee: timedelta) -> None:
    epreuve = creer_epreuve(statut="inscriptions-ouvertes", cloture_inscriptions=timezone.now() - ecoulee)

    with pytest.raises(InscriptionRefusee, match=r"^epreuve : les inscriptions sont closes"):
        inscrire(epreuve, joueur=creer_joueur(), origine="en-ligne")

    assert not Inscription.objects.exists()
    assert inscrire(epreuve, joueur=creer_joueur(), origine="sur-place").pk
    assert inscrire(epreuve, joueur=creer_joueur(), origine="federation").pk


def test_avant_la_cloture_on_s_inscrit_en_ligne() -> None:
    epreuve = creer_epreuve(statut="inscriptions-ouvertes", cloture_inscriptions=timezone.now() + timedelta(days=1))

    assert inscrire(epreuve, joueur=creer_joueur(), origine="en-ligne").pk


@pytest.mark.parametrize(
    ("champ", "donnes"),
    [
        ("joueur", {}),
        ("team", {"team": True}),
        ("team", {"joueur": True, "team": True}),
        ("titulaires", {"joueur": True, "titulaires": 1}),
        ("remplacants", {"joueur": True, "remplacants": 1}),
    ],
)
def test_entre_joueurs_il_faut_un_joueur_seul(champ: str, donnes: dict[str, Any]) -> None:
    epreuve, team = creer_epreuve(), creer_team()
    champs: dict[str, Any] = {
        nom: {"joueur": creer_joueur(), "team": team}.get(nom) or membres(team, donnes[nom]) for nom in donnes
    }

    with pytest.raises(InscriptionRefusee, match=rf"^{champ} : "):
        inscrire(epreuve, origine="federation", **champs)

    assert releve() == ([], [])


@pytest.mark.parametrize(
    ("champ", "faute"),
    [
        ("joueur", lambda champs, team: champs | {"joueur": creer_joueur()}),
        ("team", lambda champs, team: champs | {"team": None}),
        ("titulaires", lambda champs, team: champs | {"titulaires": champs["titulaires"][:1]}),
        ("titulaires", lambda champs, team: champs | {"titulaires": membres(team, 3)}),
        ("remplacants", lambda champs, team: champs | {"remplacants": membres(team, 2)}),
        ("titulaires", lambda champs, team: champs | {"titulaires": champs["titulaires"][:1] * 2}),
        ("remplacants", lambda champs, team: champs | {"remplacants": champs["titulaires"][:1]}),
        ("titulaires", lambda champs, team: champs | {"titulaires": [champs["titulaires"][0], creer_joueur()]}),
        ("remplacants", lambda champs, team: champs | {"remplacants": [creer_joueur()]}),
        ("titulaires", lambda champs, team: champs | {"titulaires": membres(team, 2, sortie=date(2025, 6, 1))}),
        ("titulaires", lambda champs, team: champs | {"titulaires": membres(creer_team(), 2)}),
        ("origine", lambda champs, team: champs | {"origine": "courrier"}),
        ("tete_de_serie", lambda champs, team: champs | {"tete_de_serie": 0}),
        ("tete_de_serie", lambda champs, team: champs | {"tete_de_serie": -1}),
        ("tete_de_serie", lambda champs, team: champs | {"tete_de_serie": 40000}),
    ],
    ids=[
        "les-deux",
        "sans-team",
        "titulaire-en-moins",
        "titulaire-en-trop",
        "remplacant-en-trop",
        "titulaire-en-double",
        "titulaire-et-remplacant",
        "titulaire-jamais-membre",
        "remplacant-jamais-membre",
        "partis",
        "d-une-autre-team",
        "origine",
        "tete-zero",
        "tete-negative",
        "tete-demesuree",
    ],
)
def test_une_composition_hors_regle_n_ecrit_rien(champ: str, faute: Any) -> None:
    epreuve, team = epreuve_de_teams(), creer_team()
    champs = {"team": team, "titulaires": membres(team, 2), "origine": "federation"}

    with pytest.raises(InscriptionRefusee, match=rf"^{champ} : "):
        inscrire(epreuve, **faute(champs, team))

    assert releve() == ([], [])


def test_une_epreuve_complete_est_refusee() -> None:
    epreuve = creer_epreuve(places=2)
    creer_inscription(epreuve)
    creer_inscription(epreuve)
    avant = releve()

    with pytest.raises(InscriptionRefusee, match=r"^epreuve : complet$"):
        inscrire(epreuve, joueur=creer_joueur(), origine="federation")

    assert releve() == avant


@pytest.mark.parametrize("etat", ["inscrite", "presente"])
def test_on_ne_s_inscrit_pas_deux_fois(etat: str) -> None:
    solo = creer_inscription(etat=etat)
    with pytest.raises(InscriptionRefusee, match=r"^joueur : déjà inscrit à ce jeu"):
        inscrire(solo.epreuve, joueur=solo.joueur, origine="federation")

    epreuve, team = epreuve_de_teams(), creer_team()
    titulaires = membres(team, 2)
    creer_inscription(epreuve, team=team, etat=etat)
    avant = releve()

    with pytest.raises(InscriptionRefusee, match=r"^team : déjà inscrite à ce jeu"):
        inscrire_la_team(epreuve, team, titulaires)

    assert releve() == avant


def test_un_joueur_n_est_pas_aligne_par_deux_teams() -> None:
    epreuve, premiere, seconde = epreuve_de_teams(), creer_team(), creer_team()
    a, b = membres(premiere, 2)
    inscrire_la_team(epreuve, premiere, [a, b])
    creer_passage(seconde, a)
    autres = [a, *membres(seconde, 1)]
    avant = releve()

    with pytest.raises(InscriptionRefusee, match=r"^titulaires : un joueur est déjà aligné") as refus:
        inscrire_la_team(epreuve, seconde, autres)

    assert a.pseudo not in str(refus.value)
    assert releve() == avant


def test_une_tete_de_serie_prise_est_refusee() -> None:
    premiere = creer_inscription(tete_de_serie=1)

    with pytest.raises(InscriptionRefusee, match=r"^tete_de_serie : "):
        inscrire(premiere.epreuve, joueur=creer_joueur(), origine="federation", tete_de_serie=1)

    assert Inscription.objects.count() == 1


@pytest.mark.parametrize("disparu", ["tournoi", "epreuve", "team", "joueur"])
def test_ce_qui_a_disparu_entre_temps_est_refuse(disparu: str) -> None:
    epreuve = creer_epreuve("teams" if disparu == "team" else "joueurs")
    champs: dict[str, Any] = {"team": creer_team()} if disparu == "team" else {"joueur": creer_joueur()}
    ligne: dict[str, models.QuerySet[Any]] = {
        "tournoi": Tournoi.objects.filter(pk=epreuve.tournoi_id),
        "epreuve": TournoiJeu.objects.filter(pk=epreuve.pk),
        "team": Team.objects.filter(pk=champs["team"].pk if disparu == "team" else None),
        "joueur": Joueur.objects.filter(pk=champs["joueur"].pk if disparu != "team" else None),
    }
    ligne[disparu].delete()

    with pytest.raises(InscriptionRefusee, match=rf"^{disparu} : n'existe plus"):
        inscrire(epreuve, origine="federation", **champs)

    assert releve() == ([], [])


def test_une_retiree_est_reactivee_avec_ses_nouveaux_alignes() -> None:
    epreuve, team = epreuve_de_teams(), creer_team()
    a, b, c = membres(team, 3)
    premiere = inscrire_la_team(epreuve, team, [a, b], tete_de_serie=1)
    retirer_en_base(premiere)

    rendue = inscrire_la_team(epreuve, team, [c, a], origine="sur-place", tete_de_serie=2)

    lue = Inscription.objects.get()
    assert rendue.pk == lue.pk == premiere.pk
    assert (lue.etat, lue.origine, lue.tete_de_serie) == ("inscrite", "sur-place", 2)
    assert lue.inscrite_le > premiere.inscrite_le
    assert composition(lue) == [(c.pk, True, 0), (a.pk, True, 1)]


def test_un_joueur_retire_est_reactive_sans_tete() -> None:
    retiree = creer_inscription(etat="retiree", tete_de_serie=4)

    rendue = inscrire(retiree.epreuve, joueur=retiree.joueur, origine="sur-place")

    assert rendue.pk == retiree.pk
    assert Inscription.objects.values_list("etat", "tete_de_serie").get() == ("inscrite", None)


@pytest.mark.parametrize("statut", ["en-cours", "termine"])
def test_tournoi_commence_la_composition_d_une_retiree_est_figee(statut: str) -> None:
    epreuve, team = epreuve_de_teams(), creer_team()
    a, b, c = membres(team, 3)
    premiere = inscrire(epreuve, team=team, titulaires=[a, b], remplacants=[c], origine="federation")
    retirer_en_base(premiere)
    passer_au(epreuve, statut)
    avant = releve()

    for titulaires, remplacants in (([a, c], [b]), ([a, b], [])):
        with pytest.raises(InscriptionRefusee, match=r"^titulaires : composition figée"):
            inscrire(epreuve, team=team, titulaires=titulaires, remplacants=remplacants, origine="federation")
        assert releve() == avant

    inscrire(epreuve, team=team, titulaires=[b, a], remplacants=[c], origine="federation")
    assert composition(premiere) == [(b.pk, True, 0), (a.pk, True, 1), (c.pk, False, 2)]


def test_une_reactivation_refusee_garde_l_ancienne_ligne_et_ses_alignes() -> None:
    epreuve, team, autre = epreuve_de_teams(), creer_team(), creer_team()
    a, b, c = membres(team, 3)
    premiere = inscrire_la_team(epreuve, team, [a, b])
    retirer_en_base(premiere)
    creer_passage(autre, c)
    aligner(creer_inscription(epreuve, team=autre), c)
    avant = releve()

    with pytest.raises(InscriptionRefusee, match=r"^titulaires : un joueur est déjà aligné"):
        inscrire_la_team(epreuve, team, [a, c])

    assert releve() == avant


def test_les_verrous_sont_pris_dans_l_ordre() -> None:
    epreuve, team = epreuve_de_teams(), creer_team()
    titulaires = membres(team, 2)
    reservees: list[str] = []

    def relever(executer: Any, sql: str, *reste: Any) -> Any:
        if sql.endswith("FOR UPDATE"):
            reservees.append(sql.split(' FROM "')[1].split('"')[0])
        return executer(sql, *reste)

    with connection.execute_wrapper(relever):
        inscrire_la_team(epreuve, team, titulaires)

    assert reservees == ["tournois_tournoi", "teams_team", "teams_passage", "inscriptions_inscription"]


@pytest.mark.django_db(transaction=True)
@pytest.mark.parametrize("tenu", ["tournoi", "team", "passage", "inscription"])
def test_l_inscription_attend_chaque_ligne_qu_elle_lit(tenu: str) -> None:
    epreuve, team = epreuve_de_teams(), creer_team()
    titulaires = membres(team, 2)
    lignes: dict[str, models.Model] = {
        "tournoi": epreuve.tournoi,
        "team": team,
        "passage": Passage.objects.filter(team=team).earliest("pk"),
        "inscription": creer_inscription(epreuve, team=team, etat="retiree"),
    }
    avant = releve()

    with tenue(lignes[tenu]), pytest.raises(OperationalError, match="lock timeout"):
        inscrire_la_team(epreuve, team, titulaires)

    assert releve() == avant


@pytest.mark.django_db(transaction=True)
def test_deux_inscriptions_a_la_derniere_place_une_seule_passe() -> None:
    epreuve = creer_epreuve(places=2)
    creer_inscription(epreuve)
    premier, second = creer_joueur(), creer_joueur()

    erreur = devancer(
        lambda: inscrire(epreuve, joueur=premier, origine="federation"),
        lambda: inscrire(epreuve, joueur=second, origine="federation"),
    )

    assert isinstance(erreur, InscriptionRefusee), erreur
    assert str(erreur) == "epreuve : complet"
    assert not second.inscriptions.exists()
    assert epreuve.inscriptions.count() == 2


@pytest.mark.django_db(transaction=True)
def test_deux_demandes_du_meme_joueur_au_meme_instant_une_seule_passe() -> None:
    epreuve, joueur = creer_epreuve(), creer_joueur()

    def demander() -> None:
        inscrire(epreuve, joueur=joueur, origine="federation")

    erreur = devancer(demander, demander)

    assert isinstance(erreur, InscriptionRefusee), erreur
    assert str(erreur) == "joueur : déjà inscrit à ce jeu"
    assert joueur.inscriptions.count() == 1
