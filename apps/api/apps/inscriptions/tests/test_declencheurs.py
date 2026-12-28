"""Ce que la base refuse seule, par déclencheur (spec 4a, § 5) : aucune écriture ne passe par un service."""

from typing import Any

import pytest
from django.db import IntegrityError, transaction

from apps.inscriptions.models import Inscription
from apps.inscriptions.tests.fabriques import aligner, creer_epreuve, creer_inscription
from apps.jeux.tests.fabriques import creer_jeu
from apps.joueurs.tests.fabriques import creer_joueur
from apps.teams.tests.fabriques import creer_team
from apps.tournois.models import TournoiJeu
from apps.tournois.tests.fabriques import creer_tournoi

pytestmark = pytest.mark.django_db


def refuse(contrainte: str) -> Any:
    return pytest.raises(IntegrityError, match=contrainte)


def remplie(places: int = 2) -> TournoiJeu:
    epreuve = creer_epreuve(places=places)
    for _ in range(places):
        creer_inscription(epreuve)
    return epreuve


def test_les_places_ne_se_depassent_pas() -> None:
    epreuve = remplie()

    with refuse("inscriptions_places"), transaction.atomic():
        creer_inscription(epreuve)

    assert epreuve.inscriptions.count() == 2


def test_sans_places_aucune_limite() -> None:
    epreuve = creer_epreuve()

    for _ in range(4):
        creer_inscription(epreuve)

    assert epreuve.inscriptions.count() == 4


def test_une_insertion_en_nombre_trop_grande_est_refusee_en_entier() -> None:
    epreuve = creer_epreuve(places=2)
    lignes = [Inscription(epreuve=epreuve, joueur=creer_joueur(), origine="federation") for _ in range(3)]

    with refuse("inscriptions_places"), transaction.atomic():
        Inscription.objects.bulk_create(lignes)

    assert not Inscription.objects.exists()


def test_une_retiree_ne_compte_pas_et_ne_revient_pas_dans_une_epreuve_pleine() -> None:
    epreuve = creer_epreuve(places=2)
    retiree = creer_inscription(epreuve, etat="retiree")
    creer_inscription(epreuve)
    creer_inscription(epreuve, etat="presente")

    with refuse("inscriptions_places"), transaction.atomic():
        Inscription.objects.filter(pk=retiree.pk).update(etat="inscrite")


def test_pointer_dans_une_epreuve_pleine_est_accepte() -> None:
    epreuve = remplie()

    assert epreuve.inscriptions.update(etat="presente") == 2


def test_les_places_d_un_jeu_ne_limitent_pas_l_autre() -> None:
    pleine, autre = creer_tournoi(jeux=[creer_jeu(), creer_jeu()]).liaisons.all()
    TournoiJeu.objects.filter(pk=pleine.pk).update(places=2)
    for epreuve in (pleine, pleine, autre, autre, autre):
        creer_inscription(epreuve)

    assert autre.inscriptions.count() == 3


def test_changer_d_epreuve_vers_une_epreuve_pleine_est_refuse() -> None:
    pleine = remplie()
    venue = creer_inscription()

    with refuse("inscriptions_places"), transaction.atomic():
        Inscription.objects.filter(pk=venue.pk).update(epreuve=pleine)


@pytest.mark.parametrize("places", [3, 5, None])
def test_les_places_se_reglent_jusqu_au_nombre_des_comptees(places: int | None) -> None:
    epreuve = creer_epreuve(places=4)
    for etat in ("inscrite", "inscrite", "presente", "retiree"):
        creer_inscription(epreuve, etat=etat)

    TournoiJeu.objects.filter(pk=epreuve.pk).update(places=places)

    assert TournoiJeu.objects.get(pk=epreuve.pk).places == places


def test_les_places_ne_descendent_pas_sous_les_comptees() -> None:
    epreuve = remplie(3)

    with refuse("inscriptions_places"), transaction.atomic():
        TournoiJeu.objects.filter(pk=epreuve.pk).update(places=2)


@pytest.mark.parametrize(("participants", "autre"), [("joueurs", "teams"), ("teams", "joueurs")])
def test_le_participant_est_de_la_nature_de_l_epreuve(participants: str, autre: str) -> None:
    epreuve = creer_epreuve(participants)
    champs = {"team": creer_team()} if autre == "teams" else {"joueur": creer_joueur()}

    with refuse("inscriptions_nature"), transaction.atomic():
        creer_inscription(epreuve, **champs)

    venue = creer_inscription(creer_epreuve(autre))
    with refuse("inscriptions_nature"), transaction.atomic():
        Inscription.objects.filter(pk=venue.pk).update(epreuve=epreuve)


@pytest.mark.parametrize(
    "champs",
    [
        {"participants": "joueurs", "titulaires": None, "remplacants": 0},
        {"titulaires": 3},
        {"titulaires": 1},
        {"remplacants": 0},
    ],
)
def test_une_epreuve_inscrite_garde_son_format(champs: dict[str, Any]) -> None:
    epreuve = creer_epreuve("teams", titulaires=2, remplacants=1)
    ligne = TournoiJeu.objects.filter(pk=epreuve.pk)
    avant = ligne.values().get()
    inscription = creer_inscription(epreuve, etat="retiree")

    with refuse("inscriptions_epreuve_occupee"), transaction.atomic():
        ligne.update(**champs)
    assert ligne.values().get() == avant

    inscription.delete()
    assert ligne.update(**champs) == 1


def test_une_epreuve_de_joueurs_inscrite_ne_passe_pas_aux_teams() -> None:
    epreuve = creer_inscription().epreuve

    with refuse("inscriptions_epreuve_occupee"), transaction.atomic():
        TournoiJeu.objects.filter(pk=epreuve.pk).update(participants="teams", titulaires=2)


def test_une_epreuve_inscrite_gagne_des_remplacants_et_change_de_rang() -> None:
    epreuve = creer_epreuve("teams", titulaires=2, remplacants=1)
    creer_inscription(epreuve)

    assert TournoiJeu.objects.filter(pk=epreuve.pk).update(remplacants=2, ordre=9) == 1


def test_seule_une_team_aligne() -> None:
    inscription = creer_inscription()

    with refuse("inscriptions_aligne_sans_team"), transaction.atomic():
        aligner(inscription, creer_joueur())


@pytest.mark.parametrize("etat", ["inscrite", "presente"])
def test_un_joueur_n_est_aligne_que_par_une_team_d_une_epreuve(etat: str) -> None:
    epreuve = creer_epreuve("teams")
    joueur = creer_joueur()
    aligner(creer_inscription(epreuve, etat=etat), joueur)
    seconde = creer_inscription(epreuve)

    with refuse("inscriptions_joueur_deja_aligne"), transaction.atomic():
        aligner(seconde, joueur)
    autre = aligner(seconde, creer_joueur())[0]
    with refuse("inscriptions_joueur_deja_aligne"), transaction.atomic():
        type(autre).objects.filter(pk=autre.pk).update(joueur=joueur)


def test_un_joueur_est_aligne_dans_deux_jeux_d_un_tournoi() -> None:
    epreuves = creer_tournoi(jeux=[creer_jeu(), creer_jeu()]).liaisons.all()
    TournoiJeu.objects.filter(pk__in=[e.pk for e in epreuves]).update(participants="teams", titulaires=2)
    joueur = creer_joueur()

    for epreuve in TournoiJeu.objects.all():
        aligner(creer_inscription(epreuve), joueur)

    assert joueur.alignements.count() == 2


def test_un_retrait_libere_les_joueurs_et_le_retour_les_reprend() -> None:
    epreuve = creer_epreuve("teams")
    joueur = creer_joueur()
    premiere = creer_inscription(epreuve)
    aligner(premiere, joueur)
    Inscription.objects.filter(pk=premiere.pk).update(etat="retiree")

    aligner(creer_inscription(epreuve), joueur)

    assert joueur.alignements.count() == 2
    with refuse("inscriptions_joueur_deja_aligne"), transaction.atomic():
        Inscription.objects.filter(pk=premiere.pk).update(etat="inscrite")


def test_une_retiree_garde_un_joueur_aligne_ailleurs() -> None:
    epreuve = creer_epreuve("teams")
    joueur = creer_joueur()
    aligner(creer_inscription(epreuve), joueur)

    aligner(creer_inscription(epreuve, etat="retiree"), joueur)

    assert joueur.alignements.count() == 2


def test_changer_d_epreuve_avec_un_joueur_deja_aligne_est_refuse() -> None:
    occupee, libre = creer_epreuve("teams"), creer_epreuve("teams")
    joueur = creer_joueur()
    aligner(creer_inscription(occupee), joueur)
    venue = creer_inscription(libre)
    aligner(venue, joueur)

    with refuse("inscriptions_joueur_deja_aligne"), transaction.atomic():
        Inscription.objects.filter(pk=venue.pk).update(epreuve=occupee)
