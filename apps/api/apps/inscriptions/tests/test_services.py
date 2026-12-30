"""Les écritures d'une inscription : ce qui passe, et les refus qui n'écrivent rien."""

from collections.abc import Sequence
from datetime import date, timedelta
from typing import Any

import pytest
from django.db import OperationalError, connection, models
from django.utils import timezone

from apps.inscriptions.models import Aligne, Inscription
from apps.inscriptions.services import (
    InscriptionRefusee,
    inscrire,
    modifier_alignement,
    placer,
    pointer,
    retirer,
)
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
    valeurs: dict[str, Any] = {"origine": "federation"} | champs
    return inscrire(epreuve, team=team, titulaires=titulaires, **valeurs)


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
    participant: Joueur | Team = creer_team() if disparu == "team" else creer_joueur()
    champs: dict[str, Any] = {"team" if disparu == "team" else "joueur": participant}
    ligne: dict[str, models.QuerySet[Any]] = {
        "tournoi": Tournoi.objects.filter(pk=epreuve.tournoi_id),
        "epreuve": TournoiJeu.objects.filter(pk=epreuve.pk),
        "team": Team.objects.filter(pk=participant.pk),
        "joueur": Joueur.objects.filter(pk=participant.pk),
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


GESTES: dict[str, Any] = {
    "retirer": retirer,
    "pointer": pointer,
    "recomposer": lambda inscription: modifier_alignement(inscription, [a.joueur for a in inscription.alignes.all()]),
    "placer": lambda inscription: placer(inscription, 1),
}


def team_inscrite(**champs: Any) -> tuple[Inscription, Team, list[Joueur]]:
    """Deux titulaires et une place de remplaçant ; la liste donne un troisième membre, non aligné."""
    epreuve, team = epreuve_de_teams(**champs), creer_team()
    joueurs = membres(team, 3)
    inscription = inscrire_la_team(epreuve, team, joueurs[:2])
    return inscription, team, joueurs


def etat_et_tete(inscription: Inscription) -> tuple[str, int | None]:
    return Inscription.objects.values_list("etat", "tete_de_serie").get(pk=inscription.pk)


@pytest.mark.parametrize("statut", STATUTS)
def test_on_se_retire_a_tout_statut_et_les_alignes_restent(statut: str) -> None:
    inscription, _, _ = team_inscrite()
    Inscription.objects.filter(pk=inscription.pk).update(tete_de_serie=1, etat="presente")
    passer_au(inscription.epreuve, statut)
    alignes = releve()[1]

    assert retirer(inscription) is inscription

    assert (inscription.etat, inscription.tete_de_serie) == etat_et_tete(inscription) == ("retiree", None)
    assert releve()[1] == alignes


def test_un_retrait_rend_la_place_la_tete_et_les_joueurs() -> None:
    inscription, _, joueurs = team_inscrite(places=2)
    placer(inscription, 1)
    creer_inscription(inscription.epreuve)
    autre = creer_team()
    for joueur in joueurs[:2]:
        creer_passage(autre, joueur)
    with pytest.raises(InscriptionRefusee, match=r"^epreuve : complet"):
        inscrire_la_team(inscription.epreuve, autre, joueurs[:2])

    retirer(inscription)

    assert inscrire_la_team(inscription.epreuve, autre, joueurs[:2], tete_de_serie=1).pk


def test_on_ne_se_retire_pas_deux_fois() -> None:
    inscription = creer_inscription(etat="retiree")

    with pytest.raises(InscriptionRefusee, match=r"^inscription : déjà retirée"):
        retirer(inscription)


@pytest.mark.parametrize("etat", ["inscrite", "presente"])
@pytest.mark.parametrize("statut", ["a-venir", "inscriptions-ouvertes", "en-cours", "termine"])
def test_pointer_rend_presente(statut: str, etat: str) -> None:
    inscription = creer_inscription(creer_epreuve(statut=statut), etat=etat)

    assert pointer(inscription) is inscription

    assert inscription.etat == etat_et_tete(inscription)[0] == "presente"


@pytest.mark.parametrize(
    ("champ", "statut", "etat"),
    [
        ("inscription", "en-cours", "retiree"),
        ("epreuve", "brouillon", "inscrite"),
        ("epreuve", "annule", "inscrite"),
        ("epreuve", "annule", "presente"),
    ],
)
def test_un_pointage_refuse_n_ecrit_rien(champ: str, statut: str, etat: str) -> None:
    inscription = creer_inscription(creer_epreuve(statut=statut), etat=etat)

    with pytest.raises(InscriptionRefusee, match=rf"^{champ} : "):
        pointer(inscription)

    assert etat_et_tete(inscription)[0] == etat


@pytest.mark.parametrize("statut", ["brouillon", "a-venir", "inscriptions-ouvertes"])
def test_la_composition_est_remplacee_tant_que_le_tournoi_n_a_pas_commence(statut: str) -> None:
    inscription, _, (a, b, c) = team_inscrite()
    passer_au(inscription.epreuve, statut)
    lue = Inscription.objects.prefetch_related("alignes").get(pk=inscription.pk)
    assert [aligne.joueur_id for aligne in lue.alignes.all()] == [a.pk, b.pk]

    rendue = modifier_alignement(lue, [c, a], [b])

    assert rendue is lue
    assert composition(lue) == [(c.pk, True, 0), (a.pk, True, 1), (b.pk, False, 2)]
    assert [aligne.joueur_id for aligne in rendue.alignes.all()] == [c.pk, a.pk, b.pk]
    modifier_alignement(lue, [b, a], [c])
    assert composition(lue) == [(b.pk, True, 0), (a.pk, True, 1), (c.pk, False, 2)]


@pytest.mark.parametrize("statut", ["en-cours", "termine", "annule"])
def test_la_composition_est_figee_des_le_debut(statut: str) -> None:
    inscription, _, (a, _b, c) = team_inscrite()
    passer_au(inscription.epreuve, statut)
    avant = releve()

    with pytest.raises(InscriptionRefusee, match=r"^titulaires : composition figée"):
        modifier_alignement(inscription, [a, c])

    assert releve() == avant


def test_quitter_la_team_apres_le_debut_ne_reecrit_rien() -> None:
    inscription, team, (a, _b, _c) = team_inscrite()
    passer_au(inscription.epreuve, "en-cours")
    avant = releve()

    Passage.objects.filter(team=team, joueur=a).update(sortie=date(2025, 6, 1))

    assert releve() == avant


@pytest.mark.parametrize(
    ("champ", "faute"),
    [
        ("titulaires", lambda a, b, c: ([a], [])),
        ("remplacants", lambda a, b, c: ([a, b], [c])),
        ("remplacants", lambda a, b, c: ([b, c], [c])),
        ("titulaires", lambda a, b, c: ([a, creer_joueur()], [])),
    ],
    ids=["en-moins", "aligne-parti", "double", "jamais-membre"],
)
def test_une_recomposition_refusee_garde_l_ancienne(champ: str, faute: Any) -> None:
    inscription, team, (a, b, c) = team_inscrite()
    Passage.objects.filter(team=team, joueur=c).update(sortie=date(2025, 6, 1))
    avant = releve()

    with pytest.raises(InscriptionRefusee, match=rf"^{champ} : "):
        modifier_alignement(inscription, *faute(a, b, c))

    assert releve() == avant


def test_recomposer_avec_un_joueur_aligne_ailleurs_est_refuse() -> None:
    inscription, team, (a, _b, _c) = team_inscrite()
    autre, (d,) = creer_team(), membres(team, 1)
    aligner(creer_inscription(inscription.epreuve, team=autre), d)
    avant = releve()

    with pytest.raises(InscriptionRefusee, match=r"^titulaires : un joueur est déjà aligné"):
        modifier_alignement(inscription, [a, d])

    assert releve() == avant


@pytest.mark.parametrize(
    ("champ", "etat", "participants"),
    [("inscription", "retiree", "teams"), ("titulaires", "inscrite", "joueurs")],
)
def test_on_ne_recompose_ni_une_retiree_ni_un_joueur(champ: str, etat: str, participants: str) -> None:
    inscription = creer_inscription(creer_epreuve(participants), etat=etat)

    with pytest.raises(InscriptionRefusee, match=rf"^{champ} : "):
        modifier_alignement(inscription, [creer_joueur(), creer_joueur()])


def test_une_tete_se_pose_se_deplace_et_se_vide() -> None:
    inscription = creer_inscription(etat="presente")

    for numero in (3, 1, None):
        assert placer(inscription, numero) is inscription
        assert inscription.tete_de_serie == etat_et_tete(inscription)[1] == numero


@pytest.mark.parametrize("numero", [0, -1, 1])
def test_une_tete_refusee_laisse_l_ancienne(numero: int) -> None:
    premiere = creer_inscription(tete_de_serie=1)
    seconde = creer_inscription(premiere.epreuve, tete_de_serie=2)

    with pytest.raises(InscriptionRefusee, match=r"^tete_de_serie : "):
        placer(seconde, numero)

    assert seconde.tete_de_serie == etat_et_tete(seconde)[1] == 2


@pytest.mark.parametrize(
    ("champ", "statut", "etat"), [("inscription", "a-venir", "retiree"), ("epreuve", "annule", "inscrite")]
)
def test_ni_une_retiree_ni_un_tournoi_annule_ne_se_placent(champ: str, statut: str, etat: str) -> None:
    inscription = creer_inscription(creer_epreuve(statut=statut), etat=etat)

    with pytest.raises(InscriptionRefusee, match=rf"^{champ} : "):
        placer(inscription, 1)

    assert etat_et_tete(inscription) == (etat, None)


@pytest.mark.parametrize("geste", list(GESTES))
def test_une_inscription_disparue_est_refusee(geste: str) -> None:
    inscription, _, _ = team_inscrite()
    lue = Inscription.objects.prefetch_related("alignes__joueur").get(pk=inscription.pk)
    Inscription.objects.filter(pk=inscription.pk).delete()

    with pytest.raises(InscriptionRefusee, match=r"^inscription : n'existe plus"):
        GESTES[geste](lue)

    assert not Inscription.objects.exists()


@pytest.mark.django_db(transaction=True)
@pytest.mark.parametrize(
    ("geste", "tenu"),
    [(geste, tenu) for geste in GESTES for tenu in ("tournoi", "team", "inscription")] + [("recomposer", "passage")],
)
def test_chaque_geste_attend_chaque_ligne_qu_il_lit(geste: str, tenu: str) -> None:
    inscription, team, _ = team_inscrite()
    lignes: dict[str, models.Model] = {
        "tournoi": inscription.epreuve.tournoi,
        "team": team,
        "inscription": inscription,
        "passage": Passage.objects.filter(team=team).earliest("pk"),
    }
    lue = Inscription.objects.prefetch_related("alignes__joueur").get(pk=inscription.pk)
    avant = releve()

    with tenue(lignes[tenu]), pytest.raises(OperationalError, match="lock timeout"):
        GESTES[geste](lue)

    assert releve() == avant


def test_l_objet_rendu_ne_garde_rien_de_perime() -> None:
    inscription, _, (a, b, c) = team_inscrite(remplacants=0)
    lue = Inscription.objects.select_related("epreuve").get(pk=inscription.pk)
    lue.__dict__["alignes_affiches"] = list(lue.alignes.all())
    TournoiJeu.objects.filter(pk=lue.epreuve_id).update(remplacants=1)

    modifier_alignement(lue, [a, b], [c])

    assert lue.epreuve.remplacants == 1
    assert "alignes_affiches" not in lue.__dict__


@pytest.mark.django_db(transaction=True)
def test_une_inscription_supprimee_pendant_l_attente_est_refusee() -> None:
    inscription = creer_inscription()

    def supprimer() -> None:
        Tournoi.objects.select_for_update().get(pk=inscription.epreuve.tournoi_id)
        Inscription.objects.filter(pk=inscription.pk).delete()

    # Le geste a lu la ligne avant de bloquer sur le tournoi : sa relecture ne la trouve plus
    erreur = devancer(supprimer, lambda: retirer(Inscription(pk=inscription.pk)))

    assert isinstance(erreur, InscriptionRefusee), erreur
    assert str(erreur) == "inscription : n'existe plus"
    assert not Inscription.objects.exists()
