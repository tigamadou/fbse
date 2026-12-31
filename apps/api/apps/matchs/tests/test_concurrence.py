"""Deux saisies qui se croisent : la seconde attend le tournoi, puis lit ce que la première a écrit."""

from collections.abc import Callable

import pytest

from apps.inscriptions.models import Inscription
from apps.inscriptions.services import InscriptionRefusee, inscrire, retirer
from apps.inscriptions.tests.concurrence import devancer
from apps.joueurs.tests.fabriques import creer_joueur
from apps.matchs.services import (
    DonneesScore,
    SaisieConcurrente,
    SaisieRefusee,
    annuler_tirage,
    configurer,
    saisir,
    tirer,
)
from apps.matchs.tests.aides import SIMPLE, camps, epreuve_tiree, match
from apps.matchs.tests.fabriques import creer_epreuve_inscrite
from apps.tournois.models import Tournoi, TournoiJeu

pytestmark = pytest.mark.django_db(transaction=True)


@pytest.mark.parametrize("annuler", [False, True], ids=["validee", "abandonnee"])
def test_la_seconde_saisie_d_un_match_est_prevenue(annuler: bool) -> None:
    epreuve, _ = epreuve_tiree(4)
    lu = match(epreuve, 1)

    erreur = devancer(
        lambda: saisir(lu, DonneesScore(a=2, b=0), version=1),
        lambda: saisir(lu, DonneesScore(a=0, b=2), version=1),
        annuler=annuler,
    )

    if annuler:
        assert erreur is None
        assert match(epreuve, 1).score_b == 2
    else:
        assert isinstance(erreur, SaisieConcurrente), erreur
        assert (erreur.match.score_a, erreur.match.score_b) == (2, 0)
        assert match(epreuve, 1).score_a == 2


def test_deux_matchs_voisins_saisis_ensemble_remplissent_le_suivant() -> None:
    epreuve, [un, deux, *_] = epreuve_tiree(4)
    premier, second = match(epreuve, 1), match(epreuve, 2)

    erreur = devancer(
        lambda: saisir(premier, DonneesScore(a=2, b=0), version=1),
        lambda: saisir(second, DonneesScore(a=2, b=1), version=1),
    )

    assert erreur is None
    assert camps(match(epreuve, 3)) == (un.pk, deux.pk)


def test_une_saisie_attend_l_annulation_du_tirage_et_ne_trouve_plus_le_match() -> None:
    epreuve, _ = epreuve_tiree(4)
    lu = match(epreuve, 1)

    erreur = devancer(lambda: annuler_tirage(epreuve), lambda: saisir(lu, DonneesScore(a=2, b=0), version=1))

    assert isinstance(erreur, SaisieRefusee), erreur
    assert str(erreur) == "match : n'existe plus"


def test_un_reglage_attend_le_retrait_de_l_epreuve_et_la_refuse() -> None:
    epreuve, _ = creer_epreuve_inscrite(0)

    def retirer_l_epreuve() -> None:
        Tournoi.objects.select_for_update().get(pk=epreuve.tournoi_id)
        TournoiJeu.objects.get(pk=epreuve.pk).delete()

    erreur = devancer(retirer_l_epreuve, lambda: configurer(epreuve, [SIMPLE]))

    assert isinstance(erreur, SaisieRefusee), erreur
    assert str(erreur) == "epreuve : n'existe plus"


@pytest.mark.parametrize("ecriture", ["inscrire", "retirer"])
def test_une_inscription_attend_le_tirage_et_le_trouve_fait(ecriture: str) -> None:
    epreuve, inscriptions = creer_epreuve_inscrite(3, statut="a-venir")
    configurer(epreuve, [SIMPLE])
    joueur = creer_joueur()
    lue = Inscription.objects.get(pk=inscriptions[0].pk)
    ecrire: dict[str, Callable[[], object]] = {
        "inscrire": lambda: inscrire(epreuve, joueur=joueur, origine="federation"),
        "retirer": lambda: retirer(lue),
    }

    erreur = devancer(lambda: tirer(epreuve, graine=1), ecrire[ecriture])

    assert isinstance(erreur, InscriptionRefusee), repr(erreur)
    assert str(erreur) == "epreuve : le tirage est fait"
    assert list(Inscription.objects.order_by("pk").values_list("pk", "etat")) == [
        (inscription.pk, "inscrite") for inscription in inscriptions
    ]
